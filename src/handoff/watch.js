// Watching Spotify's player for placeholders that were started from outside.

import { restoreSettled } from "./restore.js";
import { readSpotify } from "./spotify.js";
import { isPlaceholderItem, startFromPlaceholder } from "./start.js";
import { stopTrack } from "../playback/control.js";
import { isSkipIntoLocalFiles, redirectSkipToRecommendation } from "../playback/events.js";
import { playerContextUri } from "../playback/recommend.js";
import { clearLastPlayed } from "../playback/saved.js";
import { runtime, state } from "../playback/state.js";
import { syncSlave } from "../playback/sync.js";

let lastSpotify = readSpotify();
let lastContext = playerContextUri();

// Spotify is playing a placeholder that none of our tracks belongs to yet (it was started again after
// our track had been stopped, or an event was missed): stream the real track.
function reconcilePlaceholder() {
	const now = Date.now();
	if (now < state.suppressUntil || now < state.advancingUntil) return;
	if (!Spicetify.Player.isPlaying() || !isPlaceholderItem()) return;
	if (state.status !== "idle" && readSpotify().uri === state.placeholderUri) return;
	startFromPlaceholder();
}
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initWatch() {
	Spicetify.Player.addEventListener("onplaypause", () => {
		if (Date.now() < state.suppressUntil) return;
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
		if (Date.now() < state.suppressUntil) return;

		// One of our placeholders started: stream the real track instead.
		if (isPlaceholderItem()) {
			if (isSkipIntoLocalFiles(prev, now, prevContext)) redirectSkipToRecommendation(prev);
			else startFromPlaceholder();
			return;
		}

		// Spotify moved on to a regular track, or the user started something else: our track is over, and Spotify
		// itself restores what it plays now at the next start.
		if (restoreSettled) clearLastPlayed();
		if (state.status !== "idle") stopTrack(false);
	});

	// Safety net: events are ignored while our own pause is settling, so a placeholder that Spotify lands on
	// in that moment would otherwise play as silence.
	setInterval(reconcilePlaceholder, 700);
}
