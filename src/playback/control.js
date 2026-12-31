// Playback control: play, stop, close, skip, prefetch and the saved position.

import { config } from "../config.js";
import { LOADING_PERCENT_DELAY_MS } from "../constants.js";
import { moveSpotify, readSpotify } from "../handoff/spotify.js";
import { waitForQueue } from "../handoff/wait.js";
import { t } from "../i18n/index.js";
import { abortLoad, getAudioUrl, peekAudioUrl, trackKey } from "./audio-cache.js";
import { endCrossfade, startCrossfade } from "./crossfade.js";
import { prepareMainEqualizer } from "./equalizer.js";
import { syncVolume } from "./events.js";
import { prepareRecommendation, wouldFallIntoLocalFiles } from "./recommend.js";
import { placeholderTracks, saveLastPlayed, savedTracks } from "./saved.js";
import { audio, runtime, state } from "./state.js";
import { detachStream, seekAudio, streamTrack, trackDurationSec } from "./stream.js";
import { audioCanPlayAt, releaseClock } from "./sync.js";
import { providers } from "../providers/index.js";
import { syncPlayerUi } from "../ui/playerbar.js";
import { notify, sleep } from "../util.js";
import { logError, logWarn } from "../log.js";

// How many tracks in a row may fail before we stop skipping to the next one.
const MAX_CONSECUTIVE_FAILURES = 2;
let consecutiveFailures = 0;
// How long after a prefetch (or a queue change, see queuePlaceholder) a small drift moves Spotify, not the audio.
export const QUEUE_FOLLOW_MS = 8000;
const QUEUE_SETTLE_MS = 800; // the longest a queue change is waited for before the next item is prefetched anyway

// Streams the real track. Only called once Spotify has started a placeholder (see startFromPlaceholder), and
// Spotify has already been paused on it by then.
export async function playTrack(track, startAt = 0) {
	const token = ++runtime.playToken;
	const previous = state.current;
	// A download that is still running (also while it is streamed) is dropped when another track takes over.
	if (previous && (state.status === "loading" || trackKey(previous) !== trackKey(track))) abortLoad(previous);

	// The overlap prepared for this start (see tail.js) goes on; any other start ends one that is still running.
	if (runtime.outgoing?.fresh) runtime.outgoing.fresh = false;
	else endCrossfade();

	detachStream();
	audio.pause();
	runtime.startupUntil = 0;
	state.current = track;
	state.status = "loading";
	state.progress = 0;
	state.loadStartedAt = performance.now();
	syncPlayerUi();
	// The percentage appears only if loading takes longer than the delay, so redraw once it has passed.
	setTimeout(() => {
		if (token === runtime.playToken && state.status === "loading") syncPlayerUi();
	}, LOADING_PERCENT_DELAY_MS);

	try {
		// The progress is only shown while loading; after playback has started it is no longer needed.
		const onProgress = (p) => {
			if (token !== runtime.playToken || state.status !== "loading") return;
			state.progress = p;
			syncPlayerUi();
		};

		let url = peekAudioUrl(track);
		let streamed = false;
		if (!url && providers[track.provider].streamable) {
			try {
				await streamTrack(track, token, onProgress);
				streamed = true;
			} catch (error) {
				// Without MSE support for this format, wait for the whole download instead.
				if (!error?.streamUnsupported) throw error;
				detachStream();
			}
		}
		if (token !== runtime.playToken) return;

		if (!streamed) {
			// Route the shared element and resume the audio context while the play press is still recent.
			const equalizerReady = prepareMainEqualizer().catch(() => false);
			url ??= await getAudioUrl(track, onProgress);
			if (token !== runtime.playToken) return;
			await equalizerReady;
			if (token !== runtime.playToken) return;
			audio.src = url;
			syncVolume();
			await audio.play();
			if (token !== runtime.playToken) return;
		}

		// Continuing a restored track: the audio waits until the download has reached the saved position.
		if (startAt >= 1) await seekWhenBuffered(startAt, token);
		if (token !== runtime.playToken) return;

		state.status = "playing";
		consecutiveFailures = 0;
		releaseClock();
		startCrossfade();
		persistLastPlayed();
		syncPlayerUi();
		prefetchNext();
		prepareRecommendation(track);
	} catch (error) {
		if (token !== runtime.playToken || error?.name === "AbortError") return;
		logError("playback failed", error);
		notify(t("playFailed", error?.message || error), true);
		// Skipping ahead only makes sense while failures are isolated. When several tracks in a row fail the
		// cause is the connection (e.g. LOGIN_REQUIRED), so stop instead of looping through the queue.
		consecutiveFailures++;
		if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
			consecutiveFailures = 0;
			closeTrack();
			return;
		}
		stopTrackAfterError();
	}
}

// Moves the audio to a position that has not been downloaded yet, once it has been. The audio is paused meanwhile,
// and Spotify's clock stays held (see startFromPlaceholder), so nothing is heard from the start of the track.
async function seekWhenBuffered(seconds, token) {
	const duration = trackDurationSec();
	if (duration > 0 && seconds > duration - 3) return; // the track had practically ended: play it from the start
	runtime.player.pause();
	const deadline = Date.now() + 30000;
	while (token === runtime.playToken && !audioCanPlayAt(seconds) && Date.now() < deadline) await sleep(200);
	// A switch from the stream to the finished Blob (see switchToBlob) may put the old position back once
	// its metadata has loaded, so the position is checked and set again when it did not hold.
	for (let i = 0; i < 10 && token === runtime.playToken; i++) {
		seekAudio(seconds);
		await sleep(250);
		if (Math.abs(runtime.player.currentTime - seconds) < 1) break;
	}
	if (token === runtime.playToken) runtime.player.play().catch(() => {});
}

// Remembers the active track and its position (Spotify's clock) as the track to bring back at the next start.
export function persistLastPlayed() {
	if (!config.restoreOnStart || !state.current || !state.placeholderUri) return;
	if (state.status !== "playing" && state.status !== "paused") return;
	if (readSpotify().uri !== state.placeholderUri) return;
	saveLastPlayed(state.current, state.placeholderUri, spotifyPosition());
}

// The URI of the next item of Spotify's queue.
function nextQueuedUri() {
	const entry = Spicetify.Queue?.nextTracks?.[0];
	return entry?.contextTrack?.uri ?? entry?.uri;
}

// The track behind the next item of Spotify's queue when that is one of our placeholders, else undefined.
function nextQueuedTrack() {
	const uri = nextQueuedUri();
	return uri ? (placeholderTracks.get(uri) ?? savedTracks[uri]) : undefined;
}

// Downloads the next item of Spotify's queue ahead of time when it is one of our placeholders, so that
// it starts without a wait. The queue API is internal, so this is best effort only.
export function prefetchNext() {
	runtime.prefetchKey = null;
	runtime.followAudioUntil = Date.now() + QUEUE_FOLLOW_MS; // see syncSlave: Spotify's position may be re-reported
	if (!config.prefetchNext) return;
	try {
		const track = nextQueuedTrack();
		if (!track) return;
		runtime.prefetchKey = trackKey(track);
		getAudioUrl(track).catch(() => {});
	} catch (error) {
		logWarn("prefetch skipped", error);
	}
}

// After a placeholder was queued, Spotify's queue needs a moment to show it. Prefetches as soon as the queue's next
// item is that placeholder (checked right away and on every queue update). When it never becomes the next item
// (it went to the end of a queue that has other items) or the queue is not reported, the next item is
// prefetched after QUEUE_SETTLE_MS anyway, as before.
export async function prefetchNextWhenQueued(uri) {
	await waitForQueue(() => nextQueuedUri() === uri, QUEUE_SETTLE_MS);
	prefetchNext();
}

// Stops our track after a failure. Spotify moves on to the next item (the queue, a playlist), except when that
// would be an arbitrary local file: with autoplay on and nothing queued, Spotify stays paused instead.
export function stopTrackAfterError() {
	if (wouldFallIntoLocalFiles()) closeTrack();
	else stopTrack(true);
}

// Stops our track. With `advance`, Spotify then moves on to whatever follows the placeholder it is
// paused on (the end of a track, the next button, or a failure); without it Spotify stays where it is.
export function stopTrack(advance) {
	runtime.playToken++;
	endCrossfade();
	abortLoad(state.current);
	detachStream();
	audio.pause();
	audio.removeAttribute("src");
	audio.load();
	runtime.startupUntil = 0;
	state.current = null;
	state.status = "idle";
	state.progress = 0;
	state.placeholderUri = null;
	state.holding = false;
	syncPlayerUi();
	if (advance) moveSpotify("next");
}

// Closes our track at the user's request (close button, playback switched off): unlike stopTrack(false)
// this also stops Spotify, which is playing the silent placeholder as the clock of our track.
export function closeTrack() {
	const onPlaceholder = state.status !== "idle" && readSpotify().uri === state.placeholderUri;
	stopTrack(false);
	if (onPlaceholder && Spicetify.Player.isPlaying()) {
		state.suppressUntil = Date.now() + 500;
		Spicetify.Player.pause();
	}
}

// Spotify is the master clock of our track: the buttons below drive Spotify, and syncSlave() moves the
// audio along with it. This is why pause, seek, previous / next, repeat and shuffle all work natively.
export function skipNext() {
	runtime.userSkipAt = Date.now();
	Spicetify.Player.next();
}

// Seeks Spotify. Spicetify reads values up to 1 as a fraction, so a tiny position is sent as 0.
export function seekSpotify(seconds) {
	const ms = Math.round(seconds * 1000);
	Spicetify.Player.seek(ms > 1 ? ms : 0);
}

export function spotifyPosition() {
	return (Spicetify.Player.getProgress() || 0) / 1000;
}

export function requirePlayback() {
	if (config.playbackEnabled) return true;
	notify(t("playbackDisabled"), true);
	return false;
}
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initControl() {
	setInterval(persistLastPlayed, 3000);

	window.addEventListener("beforeunload", persistLastPlayed);
}
