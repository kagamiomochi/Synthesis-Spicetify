// Playing a placeholder, queueing it, play now / add to queue.

import { config } from "../config.js";
import { LOCAL_FILES_CONTEXT, readSpotify, reportPlaceholderError, waitForSpotifyItem } from "./spotify.js";
import { t } from "../i18n/index.js";
import { ensurePlaceholder } from "../placeholders/registry.js";
import { placeholderTitle } from "../placeholders/tags.js";
import { trackKey } from "../playback/audio-cache.js";
import { QUEUE_FOLLOW_MS, prefetchNext, requirePlayback, seekSpotify } from "../playback/control.js";
import { runtime, state } from "../playback/state.js";
import { notify } from "../util.js";

// Plays a placeholder in Spotify's own player. The songchange handler then takes over and streams the
// real track (see startFromPlaceholder).
export async function playPlaceholder(uri, title) {
	// A local file can only be played inside the Local Files context, so start that context at the placeholder.
	runtime.pendingResume = null; // a track chosen now starts from the beginning
	runtime.localStartUri = uri; // startFromPlaceholder reads this: such a track is followed by a recommendation
	runtime.startingUri = uri; // songchange reads this: leaving the active track for it is not a skip
	setTimeout(() => {
		if (runtime.startingUri === uri) runtime.startingUri = null;
	}, 3000);
	for (const attempt of [
		() => Spicetify.Player.playUri(LOCAL_FILES_CONTEXT, {}, { skipTo: { uri } }),
		() => {
			runtime.localStartUri = null;
			return Spicetify.Player.playUri(uri);
		},
	]) {
		try {
			await attempt();
		} catch (error) {
			console.warn("[Synthesis Spicetify] could not start the placeholder", error);
		}
		if (await waitForSpotifyItem(uri, title, 2000)) return;
	}
	console.warn("[Synthesis Spicetify] Spotify did not switch to the placeholder", { expected: uri, current: Spicetify.Player.data?.item?.uri });
	// Spotify did not switch. Put the placeholder at the front of the queue and skip to it instead.
	// (Both fail without an active Spotify session, which is reported below.)
	try {
		await queuePlaceholder(uri, true);
		await Spicetify.Player.next();
	} catch (error) {
		console.warn("[Synthesis Spicetify] queue fallback failed", error);
	}
	if (await waitForSpotifyItem(uri, title, 2000)) return;
	throw new Error(t("placeholderNotPlayed"));
}

// Adds a placeholder to Spotify's own queue, at the front (play next) or at the end. Resolves with true
// when it ended up at the front. These queue calls are internal APIs.
export async function queuePlaceholder(uri, next) {
	runtime.followAudioUntil = Date.now() + QUEUE_FOLLOW_MS; // the queue change makes Spotify re-report its position (see syncSlave)
	const api = Spicetify.Platform?.PlayerAPI;
	const items = [{ uri }];
	const addToEnd = () => (typeof api?.addToQueue === "function" ? api.addToQueue(items) : Spicetify.addToQueue(items));
	const upcoming = Spicetify.Queue?.nextTracks;
	if (!next || !Array.isArray(upcoming)) {
		await addToEnd();
		return false;
	}
	const first = upcoming[0]?.contextTrack;
	if (!first?.uri) {
		await addToEnd(); // nothing follows yet, so the end is also the front
		return true;
	}
	if (typeof api?.insertIntoQueue === "function") {
		try {
			await api.insertIntoQueue(items, { before: { uri: first.uri, uid: first.uid } });
			return true;
		} catch (error) {
			console.warn("[Synthesis Spicetify] could not insert at the front of the queue", error);
		}
	}
	await addToEnd();
	return false;
}

// Resolves with true once the track was handed to Spotify (or is already the active one), false when it was not.
// keepFill: the play is the first song of an artist, whose other songs are queued next (see playArtist).
export async function playNow(track, { keepFill = false } = {}) {
	if (!keepFill) runtime.artistFillToken++; // an artist's songs that are still being queued stop: this play replaces them
	if (!requirePlayback(track)) return false;
	// The same track is already active: restart it instead of asking Spotify to play its placeholder
	// again, which would look like a press of the play/pause button.
	if (state.current && trackKey(state.current) === trackKey(track) && state.status !== "idle") {
		if (state.status === "loading") return true;
		seekSpotify(0);
		if (state.status === "paused") Spicetify.Player.play();
		return true;
	}
	try {
		// Nothing may be awaited before this: choosing the placeholder folder needs the click's user gesture.
		const uri = await ensurePlaceholder(track);
		await playPlaceholder(uri, placeholderTitle(track));
		return true;
	} catch (error) {
		runtime.trialKey = null;
		reportPlaceholderError(error);
		return false;
	}
}

// Explicit one-off attempt while the playback switch is off. Only this click unlocks this one track.
export function tryPlay(track) {
	if (config.playbackEnabled) return playNow(track);
	runtime.trialKey = trackKey(track);
	return playNow(track);
}

export async function addToQueue(track, { next = false } = {}) {
	if (!requirePlayback()) return;
	try {
		const uri = await ensurePlaceholder(track);
		// Nothing is playing at all: there is no queue to add to, so start right away.
		if (!readSpotify().uri && state.status === "idle") {
			await playPlaceholder(uri, placeholderTitle(track));
			return;
		}
		const placedNext = await queuePlaceholder(uri, next);
		notify(t(placedNext ? "addedNext" : "addedQueue"));
		if (state.status !== "idle") setTimeout(prefetchNext, 800); // the queue needs a moment to update
	} catch (error) {
		reportPlaceholderError(error);
	}
}