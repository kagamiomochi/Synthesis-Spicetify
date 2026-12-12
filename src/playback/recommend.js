// Autoplay: looking up and queueing the service's next recommendation.

import { config } from "../config.js";
import { queuePlaceholder } from "../handoff/actions.js";
import { ensurePlaceholder } from "../placeholders/registry.js";
import { trackKey } from "./audio-cache.js";
import { spotifyPosition } from "./control.js";
import { runtime, state } from "./state.js";
import { trackDurationSec } from "./stream.js";
import { providers } from "../providers/index.js";
import { normalizeText } from "../providers/youtube/client.js";
import { debug, sleep } from "../util.js";

// ---- Recommendations: what plays after a track that was started on its own ----
// A track started from the search page runs in Spotify's Local Files context, so when its placeholder ends
// Spotify would move on to the next local file. The same goes for a placeholder that was queued behind a Spotify
// track that does not play from a playlist or an album. Instead the service's own recommendation is put in front
// of Spotify's queue shortly before the end, and Spotify plays that placeholder next. The same goes for
// the recommendation itself, so the chain goes on until the user plays or queues something else.
const RECOMMEND_LEAD_SECONDS = 20; // how long before the end the recommendation is queued
export const RECOMMEND_WAIT_MS = 4000; // how long the end of a track waits for a recommendation that is not ready yet
const RECENT_LIMIT = 100;
const recentKeys = []; // keys of the tracks played or recommended lately, so that a chain does not loop
export let recommendation = null; // { key, promise } the lookup for the active track, resolves with { track, uri }
let queueJob = null; // { key, promise } putting that recommendation into Spotify's queue

// The same song as a video and as an audio track has two IDs, so the title and first artist count too.
function recentKeysOf(track) {
	const artist = normalizeText(track.artists?.[0]);
	return [trackKey(track), artist ? `${normalizeText(track.title)}|${artist}` : null].filter(Boolean);
}

export function rememberRecent(track) {
	for (const key of recentKeysOf(track)) if (!recentKeys.includes(key)) recentKeys.push(key);
	while (recentKeys.length > RECENT_LIMIT) recentKeys.shift();
}

// Looks up the recommendation of the track that has just started and makes its placeholder, so that it
// is ready by the time it is needed.
export function prepareRecommendation(track) {
	recommendation = null;
	queueJob = null;
	rememberRecent(track);
	const provider = providers[track.provider];
	if (!config.autoRecommend || !provider?.recommend) return;
	const promise = (async () => {
		const candidates = await provider.recommend(track);
		const next = candidates.find((candidate) => !recentKeysOf(candidate).some((key) => recentKeys.includes(key)));
		if (!next) throw new Error("no recommendation that was not played lately");
		return { track: next, uri: await ensurePlaceholder(next) };
	})();
	promise.catch((error) => console.warn("[Synthesis Spicetify] recommendation failed", error));
	recommendation = { key: trackKey(track), promise };
}

export function playerContextUri() {
	const data = Spicetify.Player.data;
	return data?.context?.uri ?? data?.context_uri ?? data?.contextUri ?? "";
}

export function inLocalFilesContext() {
	return /local-files/i.test(playerContextUri());
}

// Contexts that Spotify itself runs to the end and continues from: a playlist, an album, an artist, the library, a station.
const COLLECTION_CONTEXT = /^spotify:(?:user:[^:]+:)?(?:playlist|collection|album|artist|show|station)\b/;

// True when nothing of Spotify's own decides what follows the active placeholder, so the recommendation has to.
// That is the case for a track that was started on its own, and also when a Spotify track was playing outside of
// a collection (a single track from the search, a context that is gone) and a placeholder was queued after it:
// once that placeholder ends, Spotify would fall back to the Local Files.
export function recommendationNeeded() {
	return state.autoChain || inLocalFilesContext() || !COLLECTION_CONTEXT.test(playerContextUri());
}

// URIs the user queued. Our own recommendation does not count.
export function userQueueUris() {
	const upcoming = Spicetify.Queue?.nextTracks;
	if (!Array.isArray(upcoming)) return [];
	return upcoming
		.filter((entry) => entry?.provider === "queue")
		.map((entry) => entry.contextTrack?.uri ?? entry.uri)
		.filter((uri) => uri && uri !== runtime.pendingAuto);
}

function userQueueHasItems() {
	return userQueueUris().length > 0;
}

// What the user had queued a moment ago. Spotify's queue has already moved on when songchange fires, so a
// jump to one of these is the user's own queue, not a skip into the Local Files context.
export let userQueueSnapshot = new Set();

async function runQueueRecommendation(key) {
	if (!config.autoRecommend || !recommendation || recommendation.key !== key) return "skip";
	if (!recommendationNeeded()) {
		debug("recommend", `skip: ${playerContextUri()} decides what follows`);
		return "skip"; // a playlist, an album or a queue decides what follows
	}
	if (Spicetify.Player.getRepeat?.() > 0) return "skip"; // repeat is on
	if (userQueueHasItems()) return "skip";
	try {
		const result = await Promise.race([recommendation.promise, sleep(RECOMMEND_WAIT_MS).then(() => null)]);
		if (!result) throw new Error("the recommendation was not ready in time");
		if (!state.current || trackKey(state.current) !== key) return "skip"; // another track took over meanwhile
		await queuePlaceholder(result.uri, true);
		runtime.pendingAuto = result.uri;
		rememberRecent(result.track);
		debug("recommend", `queued ${trackKey(result.track)} "${result.track.title}" after ${key}`);
		return "queued";
	} catch (error) {
		console.warn("[Synthesis Spicetify] could not queue the recommendation", error);
		return "failed";
	}
}

// Puts the recommendation of the active track in front of Spotify's queue, once per track.
// Resolves with "queued", "skip" (Spotify decides what follows) or "failed".
export function queueRecommendation() {
	const key = state.current && trackKey(state.current);
	if (!key) return Promise.resolve("skip");
	if (queueJob?.key !== key) queueJob = { key, promise: runQueueRecommendation(key) };
	return queueJob.promise;
}
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initRecommend() {
	setInterval(() => {
		userQueueSnapshot = new Set(userQueueUris());
	}, 1000);

	// Shortly before the end of a track the recommendation goes into Spotify's queue. Doing it this early leaves
	// time for the queue API, which is slower than the last second of the placeholder.
	setInterval(() => {
		if (state.status !== "playing" || !state.current || state.holding) return;
		if (queueJob?.key === trackKey(state.current)) return;
		const remaining = trackDurationSec() - spotifyPosition();
		if (remaining > 0 && remaining <= RECOMMEND_LEAD_SECONDS) queueRecommendation();
	}, 1000);
}
