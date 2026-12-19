// The recommendations for Spotify's home page: songs the user's own taste points to that Spotify does not have.

import { isOnSpotify, likedSongs, sameSong } from "./catalog.js";
import { loadLastPlayed, savedTracks } from "../playback/saved.js";
import { trackKey } from "../playback/audio-cache.js";
import { DEFAULT_PROVIDER, providers } from "../providers/index.js";
import { normalizeText } from "../providers/youtube/client.js";
import { debug } from "../util.js";
import { logWarn } from "../log.js";

const OWN_SEEDS = 2; // seeds taken from what was played or saved with this extension
const LIKED_SEEDS = 3; // seeds taken from the Spotify Liked Songs
const SHOWN = 30; // how many picks are collected in all (the shelf shows the first SHELF_SHOWN, "Show all" the rest)
const MAX_CHECKS = 100; // how many songs are looked up on Spotify at most per build
const CONCURRENCY = 4;
const GIVE_UP_AFTER = 3; // failed lookups in a row after which Spotify is taken for unreachable
const REFRESH_COOLDOWN_MS = 30 * 1000; // how long after a build finished before the next one may be asked for (Refresh pressed again and again)
const MIN_MS = 60 * 1000; // what is shorter or longer than this is not a song (a jingle, a mix, a live stream)
const MAX_MS = 12 * 60 * 1000;

// status: "idle" (not asked yet), "loading", "done", "failed". `tracks` are the picks when done.
export const picks = { status: "idle", tracks: [], reason: "" };
let job = null;
let lastBuiltAt = 0; // when the last build finished (0: none yet)

// How many milliseconds are left before another build may be asked for; 0 when one may be asked for now.
export function waitBeforeRefresh(builtAt = lastBuiltAt, now = Date.now()) {
	if (!builtAt || now < builtAt) return 0;
	return Math.max(0, REFRESH_COOLDOWN_MS - (now - builtAt));
}

const songKey = (track) => `${normalizeText(track.title)}|${normalizeText(track.artists?.[0])}`;

function shuffle(list) {
	const copy = [...list];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

// Tracks this extension knows the user played or saved. They are only read here: nothing new is stored.
function ownSeeds() {
	const pool = [...Object.values(savedTracks), loadLastPlayed()?.track].filter((track) => track?.id && providers[track.provider]?.recommend);
	const seen = new Set();
	const seeds = [];
	for (const track of shuffle(pool)) {
		if (seen.has(trackKey(track))) continue;
		seen.add(trackKey(track));
		seeds.push(track);
		if (seeds.length === OWN_SEEDS) break;
	}
	return seeds;
}

// The Liked Songs of Spotify as seeds of the default service: each one is searched there, and the first result that
// is the same song becomes the seed. A song the service does not have has no recommendations, so it is dropped.
async function likedSeeds() {
	const service = providers[DEFAULT_PROVIDER];
	const songs = await likedSongs(LIKED_SEEDS);
	const found = await Promise.allSettled(
		songs.map(async (song) => {
			const results = await service.search(`${song.name} ${song.artists[0].name}`, 5);
			return results.find((result) => sameSong(result, song)) ?? null;
		})
	);
	return found.map((entry) => (entry.status === "fulfilled" ? entry.value : null)).filter(Boolean);
}

async function collectSeeds() {
	const liked = await likedSeeds().catch((error) => {
		debug("home", "no seeds from the Liked Songs:", error?.message || error);
		return [];
	});
	const seeds = [];
	for (const seed of [...ownSeeds(), ...liked]) if (!seeds.some((other) => trackKey(other) === trackKey(seed))) seeds.push(seed);
	return seeds;
}

// What the services recommend after the seeds, one rank after the other so no seed drowns the rest. The seeds
// themselves, songs the user saved, and repeats (a song and its own video) are left out.
async function collectCandidates(seeds) {
	const lists = await Promise.allSettled(seeds.map((seed) => providers[seed.provider].recommend(seed)));
	const skip = new Set([...seeds, ...Object.values(savedTracks)].flatMap((track) => [trackKey(track), songKey(track)]));
	const ranked = lists.map((entry) => (entry.status === "fulfilled" ? entry.value : []));
	const candidates = [];
	for (let rank = 0; rank < Math.max(0, ...ranked.map((list) => list.length)); rank++) {
		for (const track of ranked.map((list) => list[rank])) {
			if (!track || !track.artists?.length) continue;
			if (track.durationMs > 0 && (track.durationMs < MIN_MS || track.durationMs > MAX_MS)) continue;
			if (skip.has(trackKey(track)) || skip.has(songKey(track))) continue;
			skip.add(trackKey(track));
			skip.add(songKey(track));
			candidates.push(track);
		}
	}
	return candidates;
}

async function build() {
	const seeds = await collectSeeds();
	if (!seeds.length) return { tracks: [], reason: "noSeeds" };
	const candidates = await collectCandidates(seeds);
	const found = [];
	let next = 0;
	let checked = 0;
	let failures = 0;
	let failedInRow = 0;

	async function worker() {
		while (found.length < SHOWN && checked < MAX_CHECKS && failedInRow < GIVE_UP_AFTER) {
			const rank = next++;
			const track = candidates[rank];
			if (!track) return;
			checked++;
			try {
				if (!(await isOnSpotify(track))) found.push({ rank, track });
				failedInRow = 0;
			} catch (error) {
				failures++;
				failedInRow++;
				debug("home", `could not look up "${track.title}" on Spotify:`, error?.message || error);
			}
		}
	}
	await Promise.all(Array.from({ length: CONCURRENCY }, worker));

	debug("home", "built", { seeds: seeds.length, candidates: candidates.length, checked, failures, found: found.length });
	// If Spotify could not be asked, a song cannot be called "not on Spotify": show nothing rather than guess.
	if (failures > 0 && failures === checked) return { tracks: [], reason: "unreachable" };
	return { tracks: found.sort((a, b) => a.rank - b.rank).map((entry) => entry.track), reason: found.length ? "" : "none" };
}

// Builds the picks, or hands out the job that is running. `force` throws the old picks away and starts over, but not
// while a build is running (a second one would double the requests to Spotify) and not within REFRESH_COOLDOWN_MS of
// the last one: callers show the wait with waitBeforeRefresh(). `onChange` runs when the status changes (loading, done, failed).
export function loadPicks({ force = false, onChange } = {}) {
	if (job) return job;
	if (force && waitBeforeRefresh() > 0) return Promise.resolve();
	if (!force && picks.status !== "idle") return Promise.resolve();
	picks.status = "loading";
	onChange?.();
	const mine = (job = build()
		.then(({ tracks, reason }) => {
			if (job !== mine) return;
			Object.assign(picks, { status: "done", tracks, reason });
		})
		.catch((error) => {
			if (job !== mine) return;
			logWarn("home recommendations failed", error);
			Object.assign(picks, { status: "failed", tracks: [], reason: "failed" });
		})
		.finally(() => {
			if (job === mine) {
				job = null;
				lastBuiltAt = Date.now();
			}
			onChange?.();
		}));
	return mine;
}
