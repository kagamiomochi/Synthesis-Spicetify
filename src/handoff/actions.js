// Playing a placeholder, queueing it, play now / add to queue.

import { isSpotify, playSpotify } from "./native.js";
import { dropFill } from "./owned.js";
import { LOCAL_FILES_CONTEXT, readSpotify, reportPlaceholderError, waitForSpotifyItem } from "./spotify.js";
import { t } from "../i18n/index.js";
import { provideSpicyLyrics, provideSpicyLyricsBefore } from "../lyrics/spicy.js";
import { config } from "../config.js";
import { loadLyrics } from "../lyrics/lrclib.js";
import { ensurePlaceholder } from "../placeholders/registry.js";
import { placeholderTitle } from "../placeholders/tags.js";
import { abortLoad, getAudioJob, peekAudioUrl, trackKey } from "../playback/audio-cache.js";
import { QUEUE_FOLLOW_MS, prefetchNextWhenQueued, requirePlayback, seekSpotify } from "../playback/control.js";
import { runtime, state } from "../playback/state.js";
import { debug, notify } from "../util.js";
import { logWarn } from "../log.js";

// Plays a placeholder in Spotify's own player. The songchange handler then takes over and streams the
// real track (see startFromPlaceholder).
export async function playPlaceholder(uri, title) {
	// Spicy Lyrics reads its lyrics database when the song changes, so the lyrics go in first (for a moment at most).
	await provideSpicyLyricsBefore(uri);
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
			logWarn("could not start the placeholder", error);
		}
		if (await waitForSpotifyItem(uri, title, 2000)) return;
	}
	logWarn("Spotify did not switch to the placeholder", { expected: uri, current: Spicetify.Player.data?.item?.uri });
	// Spotify did not switch. Put the placeholder at the front of the queue and skip to it instead.
	// (Both fail without an active Spotify session, which is reported below.)
	try {
		await queuePlaceholder(uri, true);
		await Spicetify.Player.next();
	} catch (error) {
		logWarn("queue fallback failed", error);
	}
	if (await waitForSpotifyItem(uri, title, 2000)) return;
	throw new Error(t("placeholderNotPlayed"));
}

// Adds a placeholder to Spotify's own queue, at the front (play next) or at the end. Resolves with true
// when it ended up at the front. These queue calls are internal APIs.
export async function queuePlaceholder(uri, next) {
	void provideSpicyLyrics(uri, { beforeStart: true }); // ready by the time the song comes up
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
			logWarn("could not insert at the front of the queue", error);
		}
	}
	await addToEnd();
	return false;
}

let earlyTrack = null; // the track whose download playNow() started ahead of Spotify

function dropEarlyLoad() {
	if (earlyTrack && !(state.current && trackKey(state.current) === trackKey(earlyTrack))) abortLoad(earlyTrack);
	earlyTrack = null;
}

// Starts the download right at the click, so that it runs while the placeholder is being made and Spotify switches
// to it. playTrack() then joins this job (or finds the finished Blob). A failure is left to playTrack(), which retries.
function startEarlyLoad(track) {
	if (earlyTrack && trackKey(earlyTrack) !== trackKey(track)) dropEarlyLoad();
	if (peekAudioUrl(track)) return;
	earlyTrack = track;
	getAudioJob(track).promise.catch(() => {});
}

// Spicy Lyrics makes the start wait for the lyrics, so their lookup begins at the click too (loadLyrics shares the
// job). Without a known length the lookup would take the one of the track that is playing now, so it is left alone.
function startEarlyLyrics(track) {
	if (config.lyricsEnabled && config.spicyLyrics && track.durationMs > 0) loadLyrics(track).catch(() => {});
}

// Resolves with true once the track was handed to Spotify (or is already the active one), false when it was not.
// keepFill: the play is the first song of an artist, whose other songs are queued next (see playArtist).
export async function playNow(track, { keepFill = false } = {}) {
	if (!keepFill) runtime.artistFillToken++; // an artist's songs that are still being queued stop: this play replaces them
	if (isSpotify(track)) {
		if (!keepFill) void dropFill();
		return playSpotify(track.uri);
	}
	if (!requirePlayback()) return false;
	// The same track is already active: restart it instead of asking Spotify to play its placeholder
	// again, which would look like a press of the play/pause button.
	if (state.current && trackKey(state.current) === trackKey(track) && state.status !== "idle") {
		if (state.status === "loading") return true;
		seekSpotify(0);
		if (state.status === "paused") Spicetify.Player.play();
		return true;
	}
	if (!keepFill) void dropFill(); // not awaited: see the user gesture below
	const clickedAt = performance.now();
	const elapsed = () => `${Math.round(performance.now() - clickedAt)} ms after the click`;
	try {
		// Nothing may be awaited before this: choosing the placeholder folder needs the click's user gesture.
		const placeholder = ensurePlaceholder(track);
		startEarlyLoad(track);
		startEarlyLyrics(track);
		const uri = await placeholder;
		debug("timing", `placeholder ready ${elapsed()}`);
		await playPlaceholder(uri, placeholderTitle(track));
		debug("timing", `Spotify switched ${elapsed()}`);
		return true;
	} catch (error) {
		dropEarlyLoad();
		reportPlaceholderError(error);
		return false;
	}
}

export async function addToQueue(track, { next = false } = {}) {
	if (!isSpotify(track) && !requirePlayback()) return;
	try {
		const uri = isSpotify(track) ? track.uri : await ensurePlaceholder(track);
		// Nothing is playing at all: there is no queue to add to, so start right away.
		if (!readSpotify().uri && state.status === "idle") {
			if (isSpotify(track)) await playSpotify(uri);
			else await playPlaceholder(uri, placeholderTitle(track));
			return;
		}
		const placedNext = await queuePlaceholder(uri, next);
		// Adding to the end of the queue already makes Spotify show its own notification.
		if (placedNext) notify(t("addedNext"));
		if (state.status !== "idle") prefetchNextWhenQueued(uri);
	} catch (error) {
		reportPlaceholderError(error);
	}
}