// Autoplay: looking up and queueing the service's next recommendation.

import { config } from "../config.js";
import { queuePlaceholder } from "../handoff/actions.js";
import { removeQueued } from "../handoff/owned.js";
import { ensurePlaceholder } from "../placeholders/registry.js";
import { trackKey } from "./audio-cache.js";
import { spotifyPosition } from "./control.js";
import { runtime, state } from "./state.js";
import { trackDurationSec } from "./stream.js";
import { providers } from "../providers/index.js";
import { normalizeText } from "../providers/youtube/client.js";
import { debug, sleep } from "../util.js";
import { logWarn } from "../log.js";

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

// Starts the lookup of the recommendation of `track` and makes its placeholder, so that it is ready by the time it is needed.
function lookUpRecommendation(track) {
	const provider = providers[track.provider];
	if (!config.autoRecommend || !provider?.recommend) return;
	const promise = (async () => {
		const candidates = await provider.recommend(track);
		const next = candidates.find((candidate) => !recentKeysOf(candidate).some((key) => recentKeys.includes(key)));
		if (!next) throw new Error("no recommendation that was not played lately");
		return { track: next, uri: await ensurePlaceholder(next) };
	})();
	promise.catch((error) => logWarn("recommendation failed", error));
	recommendation = { key: trackKey(track), promise };
}

// Looks up the recommendation of the track that has just started, so that it is ready by the time it is needed.
export function prepareRecommendation(track) {
	recommendation = null;
	queueJob = null;
	rememberRecent(track);
	lookUpRecommendation(track);
}

// The lookup for the active track. When there is none (it was never started, or Next was pressed before it was),
// one is started now instead of giving up: the caller waits for it at most RECOMMEND_WAIT_MS.
// Null when autoplay is off or the track's service has no recommendations.
export function recommendationOfActive() {
	if (!state.current) return null;
	if (recommendation?.key !== trackKey(state.current)) lookUpRecommendation(state.current);
	return recommendation?.key === trackKey(state.current) ? recommendation : null;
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

// Repeat "one" keeps the same placeholder going. Repeat "all" does not: in the Local Files context it would loop
// over arbitrary local files, so only repeating the single track counts as a reason to stay out of the way.
export function repeatsTrack() {
	return Spicetify.Player.getRepeat?.() === 2;
}

// True while our recommendation sits in Spotify's queue, so that Spotify moves on to it and not to a local file.
// `pendingAuto` alone is not enough: the user may have cleared the queue since.
export function recommendationIsQueued() {
	if (!runtime.pendingAuto) return false;
	const upcoming = Spicetify.Queue?.nextTracks;
	if (!Array.isArray(upcoming)) return true; // the queue cannot be read: trust what was queued
	return upcoming.some((entry) => entry?.provider === "queue" && (entry.contextTrack?.uri ?? entry.uri) === runtime.pendingAuto);
}

// True when, with autoplay on, nothing but the recommendation stands between the active placeholder and the
// next local file: neither a collection, nor the user's queue, nor a recommendation that is queued already,
// nor repeat-one decides what follows.
export function wouldFallIntoLocalFiles() {
	return config.autoRecommend && recommendationNeeded() && !repeatsTrack() && !userQueueHasItems() && !recommendationIsQueued();
}

// What the user had queued a moment ago. Spotify's queue has already moved on when songchange fires, so a
// jump to one of these is the user's own queue, not a skip into the Local Files context.
export let userQueueSnapshot = new Set();

async function runQueueRecommendation(key) {
	if (!config.autoRecommend) return "skip";
	if (!recommendationNeeded()) {
		debug("recommend", `skip: ${playerContextUri()} decides what follows`);
		return "skip"; // a playlist, an album or a queue decides what follows
	}
	if (repeatsTrack()) return "skip"; // repeat-one
	// The same track was prepared again (a restart): its recommendation is waiting already.
	if (recommendationIsQueued()) return "queued";
	if (userQueueHasItems()) return "skip";
	// Nothing else decides what follows, so without a recommendation Spotify would fall back to a local file.
	// "failed" makes the caller stop instead.
	const job = recommendationOfActive();
	if (job?.key !== key) return "failed";
	try {
		const result = await Promise.race([job.promise, sleep(RECOMMEND_WAIT_MS).then(() => null)]);
		if (!result) throw new Error("the recommendation was not ready in time");
		if (!state.current || trackKey(state.current) !== key) return "skip"; // another track took over meanwhile
		await queuePlaceholder(result.uri, true);
		if (state.current && trackKey(state.current) !== key) {
			await removeQueued([result.uri]); // the track changed while the entry was being added
			return "skip";
		}
		runtime.pendingAuto = result.uri;
		rememberRecent(result.track);
		debug("recommend", `queued ${trackKey(result.track)} "${result.track.title}" after ${key}`);
		return "queued";
	} catch (error) {
		logWarn("could not queue the recommendation", error);
		return "failed";
	}
}

// Puts the recommendation of the active track in front of Spotify's queue, once per track.
// Resolves with "queued", "skip" (Spotify decides what follows) or "failed".
// `final` is the end of the track: an earlier "skip" or "failed" is looked at again then, because the queue,
// the repeat mode or the lookup may have changed since the lead time.
export function queueRecommendation({ final = false } = {}) {
	const key = state.current && trackKey(state.current);
	if (!key) return Promise.resolve("skip");
	if (final && queueJob?.key === key && queueJob.outcome && queueJob.outcome !== "queued") queueJob = null;
	if (queueJob?.key !== key) {
		const job = { key, outcome: null, promise: null };
		job.promise = runQueueRecommendation(key).then((outcome) => {
			job.outcome = outcome;
			return outcome;
		});
		queueJob = job;
	}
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
