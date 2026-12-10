// Media Session metadata, handlers and position state.

import { trackKey } from "./audio-cache.js";
import { seekSpotify, skipNext, spotifyPosition } from "./control.js";
import { runtime, state } from "./state.js";
import { trackDurationSec } from "./stream.js";
import { providers } from "../providers/index.js";

// The OS media controller (MPRIS, SMTC) and tools built on it (Discord RPC, scrobblers) see two players: Spotify's
// own, which is playing the placeholder, and this page's audio element. Its Media Session is the one that
// can carry the real song, so keep it in step with the track state.
let mediaSessionKey = null; // track the current metadata was built for
let positionStateAt = 0; // last time the position was reported

function setupMediaSessionHandlers() {
	if (!("mediaSession" in navigator)) return;
	// The audio element is only a slave of Spotify's clock, so every action goes to Spotify, not to the element.
	const handlers = {
		play: () => {
			if (state.status === "paused") Spicetify.Player.play();
		},
		pause: () => {
			if (state.status === "playing") Spicetify.Player.pause();
		},
		nexttrack: () => skipNext(),
		previoustrack: () => {
			runtime.userSkipAt = Date.now();
			Spicetify.Player.back();
		},
		seekto: (details) => {
			if ((state.status === "playing" || state.status === "paused") && Number.isFinite(details?.seekTime)) seekSpotify(details.seekTime);
		},
	};
	for (const [action, handler] of Object.entries(handlers)) {
		try {
			navigator.mediaSession.setActionHandler(action, handler);
		} catch {
			// This action is not supported here.
		}
	}
}

// Reports position and length, so that progress bars and Discord's timestamps are right.
export function updatePositionState(force) {
	if (!("mediaSession" in navigator) || !state.current) return;
	const now = Date.now();
	if (!force && now - positionStateAt < 1000) return;
	const duration = trackDurationSec();
	if (!(duration > 0) || !Number.isFinite(duration)) return;
	positionStateAt = now;
	try {
		navigator.mediaSession.setPositionState({
			duration,
			playbackRate: 1,
			position: Math.min(Math.max(spotifyPosition(), 0), duration),
		});
	} catch {
		// MediaSession is best effort only.
	}
}

// Called on every state change (from syncPlayerUi). Metadata is only replaced when the track changes.
export function syncMediaSession() {
	if (!("mediaSession" in navigator)) return;
	const track = state.current;
	try {
		if (!track || state.status === "idle") {
			// Nothing of ours is playing: leave no stale song behind.
			if (mediaSessionKey !== null) {
				navigator.mediaSession.metadata = null;
				mediaSessionKey = null;
			}
			navigator.mediaSession.playbackState = "none";
			return;
		}
		const key = trackKey(track);
		if (key !== mediaSessionKey) {
			navigator.mediaSession.metadata = new MediaMetadata({
				title: track.title,
				artist: track.artists.join(", "),
				album: track.album || providers[track.provider].label,
				artwork: track.thumbnail ? [{ src: track.thumbnail, sizes: "226x226" }] : [],
			});
			mediaSessionKey = key;
		}
		// While loading, Spotify is held paused and nothing is audible yet.
		navigator.mediaSession.playbackState = state.status === "playing" ? "playing" : "paused";
		updatePositionState(true);
	} catch {
		// MediaSession is best effort only.
	}
}
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initMediaSession() {
	setupMediaSessionHandlers();
}
