// Is a song available on Spotify? Asked of Spotify's own search, so the user's market applies.

import { trackKey } from "../playback/audio-cache.js";
import { normalizeText } from "../providers/youtube/client.js";
import { logWarn } from "../log.js";

// The answers of earlier look-ups, so that a song is not asked about again at every start. They are kept in
// localStorage: a song that Spotify has stays known for a long time, one that it lacks only for a few days
// (a release can arrive later, and a wrong answer should not stay for good).
const STORE_KEY = "synthesis-spicetify:on-spotify";
const STORE_VERSION = 1; // raise it when the way an answer is found changes, so that old answers are thrown away
const KEEP_FOUND_MS = 30 * 24 * 60 * 60 * 1000;
const KEEP_MISSING_MS = 3 * 24 * 60 * 60 * 1000;
const MAX_STORED = 3000; // the newest answers are kept
const SAVE_DELAY_MS = 2000; // answers come in bursts, so they are written once after the burst

const known = new Map(); // track key -> { found, at } (at: when Spotify was asked)
let loaded = false;
let saveTimer = null;

const isFresh = (entry, now = Date.now()) => now >= entry.at && now - entry.at < (entry.found ? KEEP_FOUND_MS : KEEP_MISSING_MS);

function loadKnown() {
	if (loaded) return;
	loaded = true;
	try {
		const stored = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
		if (stored?.v !== STORE_VERSION || !stored.items || typeof stored.items !== "object") return;
		for (const [key, value] of Object.entries(stored.items)) {
			if (!Array.isArray(value) || !Number.isFinite(value[1])) continue;
			const entry = { found: value[0] === 1, at: value[1] };
			if (isFresh(entry)) known.set(key, entry);
		}
	} catch {
		// nothing usable is stored (or there is no localStorage): start with no answers
	}
}

function saveKnown() {
	saveTimer = null;
	const now = Date.now();
	const newest = [...known].filter(([, entry]) => isFresh(entry, now)).sort((a, b) => b[1].at - a[1].at).slice(0, MAX_STORED);
	const items = Object.fromEntries(newest.map(([key, entry]) => [key, [entry.found ? 1 : 0, entry.at]]));
	try {
		localStorage.setItem(STORE_KEY, JSON.stringify({ v: STORE_VERSION, items }));
	} catch (error) {
		logWarn("failed to store the Spotify look-ups", error);
	}
}

function scheduleSave() {
	if (saveTimer) return;
	saveTimer = setTimeout(saveKnown, SAVE_DELAY_MS);
	saveTimer.unref?.(); // Node only (the tests): a pending write must not keep the process alive
}

// Brackets of any kind hold what differs between two uploads of a song: "(Official Video)", "【MV】", "(feat. X)".
const BRACKETS = /[(（［\[【〔「『<＜].*?[)）］\]】〕」』>＞]/gu;

export function stripBrackets(text) {
	return String(text ?? "").replace(BRACKETS, " ");
}

// The title with brackets and "feat. ..." left out, normalised. A title that is nothing but brackets is kept whole.
export function baseTitle(title) {
	const stripped = stripBrackets(title).replace(/\b(?:feat|ft)\.?\s.*$/iu, " ");
	return normalizeText(stripped) || normalizeText(title);
}

// Whether a track of this extension and a Spotify track ({ name, artists: [{ name }], duration_ms }) are the same song.
// The titles must agree (equal, or one inside the other when it is long enough to mean something) and so must the
// artists. A video's title often carries the artist ("Artist - Title"), so that counts as the artist, too.
export function sameSong(track, item) {
	const a = baseTitle(track.title);
	const b = baseTitle(item.name);
	if (!a || !b) return false;
	const exact = a === b;
	if (!exact && !(Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a)))) return false;
	const theirs = (item.artists ?? []).map((artist) => normalizeText(artist.name)).filter((name) => name.length >= 2);
	const mine = (track.artists ?? []).map(normalizeText).filter((name) => name.length >= 2);
	const whole = normalizeText(track.title);
	if (theirs.some((name) => whole.includes(name) || mine.some((own) => own.includes(name) || name.includes(own)))) return true;
	// An artist written another way (romaji, a channel name) is still the same song when the title and the length agree.
	return exact && track.durationMs > 0 && item.duration_ms > 0 && Math.abs(track.durationMs - item.duration_ms) <= 3000;
}

// Spotify's own search (the one behind its search page), asked through the client instead of api.spotify.com/v1:
// that Web API can answer 429 for the whole client, and this is a separate route. The reply is shaped like the Web API's
// track objects ({ name, artists: [{ name }], duration_ms }), which is what sameSong() reads.
const TOP_RESULTS = 10;

async function searchSpotify(query) {
	const res = await Spicetify.GraphQL.Request(Spicetify.GraphQL.Definitions.searchModalResults, {
		searchTerm: query,
		offset: 0,
		limit: TOP_RESULTS,
		numberOfTopResults: TOP_RESULTS,
		includeAudiobooks: false,
		includeArtistHasConcertsField: false,
		includePreReleases: false,
		includeAuthors: false,
	});
	// An error does not always reject: it can come back as a body without the results. Treating that as "no results"
	// would make every song look like it is missing from Spotify, so throw instead.
	const entries = res?.data?.searchV2?.topResultsV2?.itemsV2;
	if (res?.errors?.length || !Array.isArray(entries)) {
		throw new Error(`Spotify search failed: ${res?.errors?.[0]?.message ?? "no results in response"}`);
	}
	return entries
		.map((entry) => entry?.item?.data)
		.filter((data) => data?.__typename === "Track" && data.name)
		.map((data) => ({
			name: data.name,
			artists: (data.artists?.items ?? []).map((artist) => ({ name: artist?.profile?.name })).filter((artist) => artist.name),
			duration_ms: data.duration?.totalMilliseconds ?? 0,
		}));
}

// Resolves with true when Spotify has the song, false when it does not. Rejects when Spotify could not be asked: that
// says nothing about the song, so the caller must not take it for "not on Spotify" (and it is not remembered).
export async function isOnSpotify(track) {
	loadKnown();
	const key = trackKey(track);
	const entry = known.get(key);
	if (entry && isFresh(entry)) return entry.found;
	const query = [stripBrackets(track.title), track.artists?.[0]].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
	const items = await searchSpotify(query);
	const found = items.some((item) => sameSong(track, item));
	known.set(key, { found, at: Date.now() });
	scheduleSave();
	return found;
}

// Up to `count` songs from the user's most recent Liked Songs, picked at random, as { name, artists, duration_ms }.
// Read from the client's own library, not from api.spotify.com/v1/me/tracks (see searchSpotify).
export async function likedSongs(count) {
	const result = await Spicetify.Platform.LibraryAPI.getTracks({ limit: 50, offset: 0 });
	const songs = (result?.items ?? [])
		.map((track) => ({
			name: track?.name,
			artists: (track?.artists?.length ? track.artists : [track?.album?.artist]).filter((artist) => artist?.name),
			duration_ms: track?.duration?.milliseconds ?? 0,
		}))
		.filter((song) => song.name && song.artists.length);
	for (let i = songs.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[songs[i], songs[j]] = [songs[j], songs[i]];
	}
	return songs.slice(0, count);
}
