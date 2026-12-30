// Queue entries that the extension added by itself, so that they can be taken out again once they are stale.
// Songs that the user queued ("add to queue" / "play next") are never tracked here.

import { runtime } from "../playback/state.js";
import { logWarn } from "../log.js";

let fill = []; // URIs queued by playing an artist or a playlist, one item per queue entry

// Removes one queue entry per URI. The queue APIs are internal, so this is best effort only.
export async function removeQueued(uris) {
	const api = Spicetify.Platform?.PlayerAPI;
	const upcoming = Spicetify.Queue?.nextTracks;
	if (typeof api?.removeFromQueue !== "function" || !Array.isArray(upcoming)) return;
	const wanted = [...uris];
	const items = [];
	for (const entry of upcoming) {
		if (entry?.provider !== "queue") continue;
		const uri = entry.contextTrack?.uri ?? entry.uri;
		const index = wanted.indexOf(uri);
		if (index < 0) continue;
		wanted.splice(index, 1);
		items.push({ uri, uid: entry.contextTrack?.uid ?? entry.uid });
	}
	if (!items.length) return;
	try {
		await api.removeFromQueue(items);
	} catch (error) {
		logWarn("could not remove stale songs from the queue", error);
	}
}

export function rememberFill(uri) {
	fill.push(uri);
}

// The entry has started to play, so it is no longer in the queue.
export function forgetFill(uri) {
	const index = fill.indexOf(uri);
	if (index >= 0) fill.splice(index, 1);
}

// Something else is played: what is left of the previous artist or playlist goes.
export function dropFill() {
	const uris = fill;
	fill = [];
	return removeQueued(uris);
}

// Spotify moved to `activeUri`. A recommendation that is still waiting belongs to the track that was left.
export function dropPendingRecommendation(activeUri) {
	const uri = runtime.pendingAuto;
	if (!uri || uri === activeUri) return Promise.resolve();
	runtime.pendingAuto = null;
	return removeQueued([uri]);
}
