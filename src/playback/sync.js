// Keeping Spotify's clock (the silent placeholder) in step with our audio.

import { readSpotify } from "../handoff/spotify.js";
import { seekSpotify, spotifyPosition } from "./control.js";
import { runtime, state } from "./state.js";
import { seekAudio, trackDurationSec } from "./stream.js";
import { syncPlayerUi } from "../ui/playerbar.js";
import { debug } from "../util.js";

const SYNC_TOLERANCE = 0.4; // seconds the audio may be off Spotify's position before it is moved
const REWIND_CONFIRM_MAX = 5; // a rewind of up to this many seconds is treated as possible clock jitter first
const REWIND_CONFIRM_MS = 600; // ...and is only followed when it lasts this long
const AHEAD_MOVE_MAX = 1; // Spotify this many seconds ahead of the audio or less: Spotify is moved back to the audio (see syncSlave)
let rewindSince = 0; // when the audio first got ahead of Spotify's clock (0 = not ahead)
// Right after Spotify is released, its position is only extrapolated and gets corrected a moment later (by up
// to about a second, in either direction). Pulling the audio along with that is heard as a rewind or a skip,
// so for this long after the release Spotify is moved to the audio instead.
const STARTUP_FOLLOW_MS = 4000;
const STARTUP_SEEK_COOLDOWN_MS = 800; // Spotify's position needs a moment to show a seek
let startupSeekAt = 0; // when Spotify was last moved to the audio
const QUEUE_FOLLOW_MAX_DRIFT = 2; // seconds; while followAudioUntil runs, a drift up to this is Spotify's re-reported position, not a seek
const RESUME_MARGIN = 1.5; // seconds that must be downloaded beyond a position before the clock runs from there

// True when the audio can play from this position right now (it is downloaded far enough).
export function audioCanPlayAt(seconds) {
	if (!runtime.activeStream || runtime.activeStream.sink.isComplete() || runtime.activeStream.job.finished) return true;
	const duration = trackDurationSec();
	const ranges = runtime.player.buffered;
	for (let i = 0; i < ranges.length; i++) {
		if (seconds < ranges.start(i) - 0.05) continue;
		if (ranges.end(i) >= seconds + RESUME_MARGIN || ranges.end(i) >= duration - 0.1) return true;
	}
	return false;
}

// Stops Spotify's clock until the audio has caught up (the data behind a seek has not arrived yet).
function holdClock() {
	state.holding = true;
	runtime.player.pause();
	state.suppressUntil = Date.now() + 500; // our own pause must not look like a user action
	Spicetify.Player.pause();
}

// The track has loaded while Spotify was held on its placeholder: bring Spotify's clock to the audio and
// let it run. The audio keeps following it from here on, except during the start (see STARTUP_FOLLOW_MS).
export function releaseClock() {
	if (!state.holding) return;
	state.holding = false;
	const at = runtime.player.currentTime;
	if (Math.abs(at - spotifyPosition()) > SYNC_TOLERANCE) seekSpotify(at);
	runtime.startupUntil = Date.now() + STARTUP_FOLLOW_MS;
	startupSeekAt = 0;
	Spicetify.Player.play();
}

// Keeps the audio on Spotify's clock. Runs on Spotify's play / pause events and on a timer.
export function syncSlave() {
	if (state.status === "idle" || state.status === "loading") return; // playTrack() hands the clock over
	if (!state.placeholderUri || readSpotify().uri !== state.placeholderUri) return;
	const position = spotifyPosition();

	if (state.holding) {
		if (!audioCanPlayAt(position)) {
			// Spotify must not run while there is nothing to hear (a play press, for example).
			if (Spicetify.Player.isPlaying()) {
				state.suppressUntil = Date.now() + 300;
				Spicetify.Player.pause();
			}
			return;
		}
		state.holding = false;
		Spicetify.Player.play(); // Spotify's play event calls this function again
		return;
	}

	if (!Spicetify.Player.isPlaying()) {
		if (!runtime.player.paused) runtime.player.pause();
		if (state.status !== "paused") {
			state.status = "paused";
			syncPlayerUi();
		}
		return;
	}

	// Spotify runs. After the audio has ended, Spotify may still be inside the last seconds of its placeholder.
	const tail = runtime.player.ended && position >= runtime.player.currentTime - 2;
	const drift = runtime.player.currentTime - position; // > 0: the audio is ahead of Spotify's clock
	let follow = !tail && Math.abs(drift) > SYNC_TOLERANCE;
	// Queuing a track or prefetching the next one makes Spotify publish its player state again, and the position in
	// it can be a little behind the audio. Following that would rewind the audio, so for a while after such an event
	// a small drift is handled like the start: Spotify is moved to the audio.
	const startup = Date.now() < runtime.startupUntil;
	const queueSettling = !startup && Date.now() < runtime.followAudioUntil && Math.abs(drift) < QUEUE_FOLLOW_MAX_DRIFT;
	// Spotify's clock a little ahead of the audio is its re-reported position, not a seek by the user. Seeking the
	// audio forward would be heard as a skip (and a short stall), while moving the silent placeholder is not.
	const ahead = follow && drift < 0 && -drift < AHEAD_MOVE_MAX;
	if (follow && (startup || queueSettling || ahead)) {
		if (Date.now() - startupSeekAt > STARTUP_SEEK_COOLDOWN_MS) {
			startupSeekAt = Date.now();
			debug("sync", `${startup ? "start" : queueSettling ? "queue" : "ahead"}: Spotify ${position.toFixed(2)} -> audio ${runtime.player.currentTime.toFixed(2)} (drift ${drift.toFixed(2)}s)`);
			seekSpotify(runtime.player.currentTime);
		}
		follow = false;
		rewindSince = 0;
	} else if (follow && drift > 0 && drift < REWIND_CONFIRM_MAX) {
		// Spotify's position is only extrapolated from its last state update, so it can dip for a moment.
		// Following such a dip rewinds the audio, so a small rewind has to last before it is followed.
		rewindSince ||= Date.now();
		if (Date.now() - rewindSince < REWIND_CONFIRM_MS) follow = false;
	} else {
		rewindSince = 0;
	}
	if (follow) {
		if (!audioCanPlayAt(position)) {
			holdClock();
			return;
		}
		debug("sync", `seek audio ${runtime.player.currentTime.toFixed(2)} -> ${position.toFixed(2)} (drift ${drift.toFixed(2)}s)`);
		rewindSince = 0;
		seekAudio(position);
	}
	if (runtime.player.paused && !tail) runtime.player.play().catch(() => {});
	if (state.status !== "playing") {
		state.status = "playing";
		syncPlayerUi();
	}
}
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initSync() {
	setInterval(syncSlave, 250);
}
