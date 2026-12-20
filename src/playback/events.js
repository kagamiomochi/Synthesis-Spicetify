// Skip detection, end of track, audio element events and volume sync.

import { config } from "../config.js";
import { playPlaceholder } from "../handoff/actions.js";
import { readSpotify, reportPlaceholderError } from "../handoff/spotify.js";
import { startFromPlaceholder } from "../handoff/start.js";
import { t } from "../i18n/index.js";
import { placeholderTitle } from "../placeholders/tags.js";
import { trackKey } from "./audio-cache.js";
import { closeTrack, seekSpotify, spotifyPosition, stopTrack, stopTrackAfterError } from "./control.js";
import { updatePositionState } from "./media-session.js";
import { RECOMMEND_WAIT_MS, playerContextUri, queueRecommendation, recommendation, recommendationNeeded, rememberRecent, repeatsTrack, userQueueSnapshot } from "./recommend.js";
import { audio, runtime, state } from "./state.js";
import { audioStateText, debug, debugError, notify, sleep } from "../util.js";

// ---- Skipping (Spotify's own next button, media keys) ----
// Spotify moves to the next local file on its own, and songchange tells us afterwards. So when our active track
// is left for another placeholder that nobody queued, that placeholder is stopped and the recommendation is
// played instead.
export function isSkipIntoLocalFiles(prev, now, prevContext) {
	if (!config.autoRecommend || state.status === "idle" || !state.current || prev.uri !== state.placeholderUri) return false;
	// Starting a track on the search page while another one is active also leaves the active placeholder
	// for another one, but that is the user's choice and must play as asked.
	if (now.uri === runtime.startingUri) return false;
	// Another playlist, album or queue was started in Spotify itself.
	const context = playerContextUri();
	if (prevContext && context && prevContext !== context) return false;
	// Without a recommendation of its own the skip is still caught: redirectSkipToRecommendation then stops
	// instead of letting an arbitrary local file play.
	if (!recommendationNeeded()) return false;
	if (repeatsTrack()) return false;
	return now.uri !== runtime.pendingAuto && !userQueueSnapshot.has(now.uri);
}

// True when Spotify went back to the track that was playing before (the previous button), not forward.
function movedBackTo(prevUri) {
	const next = Spicetify.Queue?.nextTracks?.[0];
	return (next?.contextTrack?.uri ?? next?.uri) === prevUri;
}

export async function redirectSkipToRecommendation(prev) {
	const job = recommendation?.key === trackKey(state.current) ? recommendation : null;
	const token = runtime.playToken;
	// The next local file is a silent placeholder: keep it from running while this is sorted out.
	state.suppressUntil = Date.now() + 500;
	state.advancingUntil = Date.now() + RECOMMEND_WAIT_MS + 2500;
	Spicetify.Player.pause();
	await sleep(250); // Spotify's queue needs a moment to show which way it moved
	if (token !== runtime.playToken) return;
	if (movedBackTo(prev.uri)) {
		// The previous button: nothing to redirect, play what Spotify went back to.
		state.advancingUntil = 0;
		startFromPlaceholder();
		return;
	}
	let result = null;
	try {
		result = job ? await Promise.race([job.promise, sleep(RECOMMEND_WAIT_MS).then(() => null)]) : null;
	} catch {
		// reported by prepareRecommendation
	}
	if (token !== runtime.playToken) return;
	state.advancingUntil = 0;
	state.suppressUntil = 0; // the songchange of the recommendation must not be ignored
	stopTrack(false);
	if (!result) {
		notify(t("recommendFailed"), true); // Spotify stays paused on the local file
		return;
	}
	rememberRecent(result.track);
	debug("recommend", `skip: playing ${trackKey(result.track)} "${result.track.title}" instead of ${prev.uri}`);
	try {
		await playPlaceholder(result.uri, placeholderTitle(result.track));
	} catch (error) {
		reportPlaceholderError(error);
	}
}

// The player (the audio element or the PCM engine) has played to the end.
export async function handlePlayerEnded() {
	if (state.status === "idle" || state.holding || readSpotify().uri !== state.placeholderUri) return;
	const token = runtime.playToken;
	const outcome = await queueRecommendation({ final: true });
	if (token !== runtime.playToken || state.status === "idle") return; // another track took over while waiting
	if (outcome === "failed") {
		// Letting Spotify move on would play an arbitrary local file, so stop here instead.
		notify(t("recommendFailed"), true);
		closeTrack();
		return;
	}
	// Let Spotify run out its placeholder by itself, so that repeat and shuffle apply as usual.
	const duration = Spicetify.Player.getDuration();
	if (duration - spotifyPosition() * 1000 > 300) seekSpotify((duration - 150) / 1000);
}

// Keep the volume in sync with Spotify's volume slider.
export function syncVolume() {
	try {
		const volume = Math.min(1, Math.max(0, Spicetify.Player.getVolume())) * runtime.fadeIn;
		const muted = Spicetify.Player.getMute();
		audio.volume = volume;
		audio.muted = muted;
		if (runtime.player !== audio) {
			runtime.player.volume = volume;
			runtime.player.muted = muted;
		}
	} catch {
		// ignore
	}
}
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initEvents() {
	// Audio element events
	audio.addEventListener("ended", handlePlayerEnded);

	for (const name of ["loadedmetadata", "canplay", "playing", "waiting", "stalled", "emptied", "abort"]) {
		audio.addEventListener(name, () => {
			if (audio.getAttribute("src")) debug("audio", `${name}: ${audioStateText(audio)}`);
		});
	}

	audio.addEventListener("error", () => {
		if (!audio.getAttribute("src")) return;
		// MediaError codes: 1 aborted, 2 network, 3 decode, 4 source not supported
		debugError("audio", `error: code ${audio.error?.code}, message "${audio.error?.message}", ${audioStateText(audio)}`);
		notify(t("playFailed", audio.error?.message || "media error"), true);
		stopTrackAfterError();
	});

	audio.addEventListener("timeupdate", () => {
		runtime.activeStream?.sink.poke();
		updatePositionState(false);
	});

	setInterval(() => {
		if (state.status !== "idle") syncVolume();
	}, 500);
}
