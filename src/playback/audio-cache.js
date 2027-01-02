// Downloaded audio kept as Blob URLs, and the download jobs.

import { trackTransfer } from "../net/curl.js";
import { MAX_CACHED_TRACKS } from "../constants.js";
import { runtime, state } from "./state.js";
import { providers } from "../providers/index.js";

const audioCache = new Map(); // key -> { url }
const inflight = new Map(); // key -> { controller, listeners, promise }
export const trackKey = (track) => `${track.provider}:${track.id}`;

function evictCache() {
	const keep = new Set([state.current && trackKey(state.current), runtime.prefetchKey, runtime.outgoing?.key].filter(Boolean));
	for (const key of [...audioCache.keys()]) {
		if (audioCache.size <= MAX_CACHED_TRACKS) break;
		if (keep.has(key)) continue;
		URL.revokeObjectURL(audioCache.get(key).url);
		audioCache.delete(key);
	}
}

export function clearAudioCache() {
	const current = state.current && trackKey(state.current);
	for (const [key, entry] of [...audioCache]) {
		if (key === current && state.status !== "idle") continue;
		URL.revokeObjectURL(entry.url);
		audioCache.delete(key);
	}
}

// Returns the cached Blob URL of a finished download, or null.
export function peekAudioUrl(track) {
	const key = trackKey(track);
	const cached = audioCache.get(key);
	if (!cached) return null;
	audioCache.delete(key);
	audioCache.set(key, cached); // refresh LRU order
	return cached.url;
}

// Starts (or joins) the download of a track. Besides the final Blob URL, a job lets "sinks" follow
// the download chunk by chunk. It keeps the chunks received so far, so a sink can join late.
export function getAudioJob(track) {
	const key = trackKey(track);
	let job = inflight.get(key);
	// A job that was aborted may still be listed until its request settles. Joining it would make this
	// request fail with an abort error, so start a fresh job instead.
	if (job && !job.controller.signal.aborted) return job;

	const controller = new AbortController();
	const created = { controller, listeners: new Set(), sinks: new Set(), mime: "", parts: [], finished: false, promise: null };
	created.promise = trackTransfer(() =>
		providers[track.provider].fetchAudio(track, {
			signal: controller.signal,
			onProgress: (p) => created.listeners.forEach((fn) => fn(p)),
			onStart: (mime) => {
				created.mime = mime;
				created.sinks.forEach((sink) => sink.start(mime));
			},
			onChunk: (chunk) => {
				created.parts.push(chunk);
				created.sinks.forEach((sink) => sink.append(chunk));
			},
		})
	)
		.then(({ blob }) => {
			created.finished = true;
			created.parts = [];
			created.sinks.forEach((sink) => sink.end());
			const url = URL.createObjectURL(blob);
			audioCache.set(key, { url });
			evictCache();
			return url;
		})
		.finally(() => {
			// Do not remove a newer job that replaced this one under the same key.
			if (inflight.get(key) === created) inflight.delete(key);
		});
	inflight.set(key, created);
	return created;
}

// Resolves with the Blob URL once the whole track has been downloaded.
export function getAudioUrl(track, onProgress) {
	const cachedUrl = peekAudioUrl(track);
	if (cachedUrl) return Promise.resolve(cachedUrl);

	const job = getAudioJob(track);
	if (onProgress) job.listeners.add(onProgress);
	return job.promise;
}

export function abortLoad(track) {
	if (!track) return;
	const key = trackKey(track);
	if (key === runtime.prefetchKey) return; // still wanted as the next track
	inflight.get(key)?.controller.abort();
}