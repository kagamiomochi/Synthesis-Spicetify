// Watching Spotify's player for placeholders that were started from outside.

import { dropPendingRecommendation } from "./owned.js";
import { cancelParking, restoreSettled } from "./restore.js";
import { readSpotify } from "./spotify.js";
import { isPlaceholderItem, startFromPlaceholder } from "./start.js";
import { stopTrack } from "../playback/control.js";
import { isSkipIntoLocalFiles, redirectSkipToRecommendation } from "../playback/events.js";
import { playerContextUri } from "../playback/recommend.js";
import { clearLastPlayed } from "../playback/saved.js";
import { runtime, state } from "../playback/state.js";
import { syncSlave } from "../playback/sync.js";
import { holdTail, tailLeft } from "../playback/tail.js";

let lastSpotify = readSpotify();
let lastContext = playerContextUri();

// One of our placeholders is the current item now: stream its track, or play the recommendation when the
// user skipped out of a track into a placeholder that nobody queued.
function followPlaceholder(prev, now, prevContext) {
	if (isSkipIntoLocalFiles(prev, now, prevContext)) redirectSkipToRecommendation(prev);
	else startFromPlaceholder();
}

// Spotify is playing a placeholder that none of our tracks belongs to yet (it was started again after
// our track had been stopped, or an event was missed): stream the real track.
function reconcilePlaceholder() {
	const now = Date.now();
	if (now < state.suppressUntil || now < state.advancingUntil || state.tailHold) return;
	if (!Spicetify.Player.isPlaying() || !isPlaceholderItem()) return;
	if (state.status !== "idle" && readSpotify().uri === state.placeholderUri) return;
	startFromPlaceholder();
}
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initWatch() {
	Spicetify.Player.addEventListener("onplaypause", () => {
		if (Date.now() < state.suppressUntil || state.tailHold) return;
		if (state.status !== "idle" && readSpotify().uri === state.placeholderUri) {
			// Spotify is the clock of the active track: a play or pause press moves the audio along with it.
			if (state.status === "loading" && Spicetify.Player.isPlaying()) {
				// Nothing to hear yet, so keep the clock stopped until the track has loaded.
				state.suppressUntil = Date.now() + 300;
				Spicetify.Player.pause();
				return;
			}
			syncSlave();
			return;
		}
		if (!Spicetify.Player.isPlaying()) return;
		reconcilePlaceholder();
	});

	Spicetify.Player.addEventListener("songchange", () => {
		const now = readSpotify();
		const prev = lastSpotify;
		const prevContext = lastContext;
		lastSpotify = now;
		lastContext = playerContextUri();
		if (!now.uri || now.uri === prev.uri) return;
		if (runtime.pendingResume && now.uri !== runtime.pendingResume.uri) runtime.pendingResume = null;
		// Skipped away from the restored placeholder while it was still being parked: this is a real change.
		cancelParking();
		if (Date.now() < state.suppressUntil) return;

		// One of our placeholders started: stream the real track instead.
		if (isPlaceholderItem()) {
			// Spotify's crossfade switches a few seconds early: let the audio of the old track play out first.
			const left = tailLeft(prev.uri);
			if (left > 0) holdTail(now.uri, left, () => followPlaceholder(prev, now, prevContext));
			else followPlaceholder(prev, now, prevContext);
			return;
		}

		// Spotify moved on to a regular track, or the user started something else: our track is over, and Spotify
		// itself restores what it plays now at the next start.
		if (restoreSettled) clearLastPlayed();
		void dropPendingRecommendation(now.uri);
		if (state.status !== "idle") stopTrack(false);
	});

	// Safety net: events are ignored while our own pause is settling, so a placeholder that Spotify lands on
	// in that moment would otherwise play as silence.
	setInterval(reconcilePlaceholder, 700);
}
