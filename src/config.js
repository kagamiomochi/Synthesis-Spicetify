// User settings: defaults, loading, saving and resetting (kept in localStorage).

import { CONFIG_KEY } from "./constants.js";
import { logWarn } from "./log.js";

const DEFAULT_CONFIG = {
	// Public (shared) Wisp proxies, tried in order. They are enough for search, but YouTube rejects
	// their data center IPs for playback. Traffic stays end-to-end TLS encrypted.
	wispServers: ["wss://wisp.mercurywork.shop/"],
	// Local Wisp server (your own IP). Only used while playback is enabled.
	localWisp: "ws://localhost:6001/",
	// Playback needs the local Wisp server, so it is opt-in.
	playbackEnabled: false,
	// Set when a trial over the public Wisp actually started playing: playback is then kept on without a local Wisp.
	publicPlayback: false,
	// Absolute path of the folder registered as a Spotify Local Files source for the placeholders.
	placeholderFolder: "",
	// InnerTube clients tried in order to obtain a directly playable audio URL.
	clients: ["visionos", "tv_samsung"],
	resultLimit: 20,
	prefetchNext: true,
	// When a track that was started on its own ends, play its service's next recommendation instead of
	// letting Spotify move on to the next local file.
	autoRecommend: true,
	// Delete placeholder files that no playlist, queue or session uses any more (see cleanupPlaceholders).
	autoCleanup: true,
	// At startup, bring back the track that was playing last (paused, at its saved position; see restoreLastTrack).
	restoreOnStart: true,
	// Show recommended songs that Spotify does not have on Spotify's home page (see ui/home.js).
	homeRecommend: true,
	// A lyrics button in the player bar for the songs played with Synthesis; the lyrics come from LRCLIB (see lyrics/lrclib.js).
	lyricsEnabled: true,
	// Apply Spotify's equalizer settings to the songs played with Synthesis (see playback/equalizer.js).
	equalizerEnabled: true,
	// Show the video of YouTube / niconico tracks in the Now Playing panel. Opt-in: it costs extra bandwidth.
	videoEnabled: false,
	// Show the comments card of YouTube Music / SoundCloud / niconico tracks in the Now Playing panel (see comments/card.js).
	commentsEnabled: true,
	// Convert niconico's H.264 video to VP8 (downloads ffmpeg.wasm, about 32 MB, and uses the CPU).
	videoTranscode: false,
	// Hand the lyrics of the songs played with Synthesis to Spicy Lyrics, which then draws them (see lyrics/spicy.js).
	// Opt-in: the lookup at LRCLIB then happens when a song is played or queued, not only when the lyrics button is pressed.
	spicyLyrics: false,
	// Report the songs played with Synthesis to ListenBrainz (see scrobble/scrobbler.js). Needs the user token.
	scrobbleEnabled: false,
	// Also report Spotify's own tracks (not only the ones played with Synthesis).
	scrobbleSpotify: true,
	listenbrainzToken: "",
};

// Whether a stored value can be used in place of the default of that setting: same type, and for the lists
// (Wisp servers, InnerTube clients saved by older versions) a non-empty array of strings, since an empty one
// leaves nothing to try.
function isUsable(value, fallback) {
	if (Array.isArray(fallback)) {
		return Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === "string" && item);
	}
	if (typeof fallback === "number") return Number.isFinite(value) && value > 0;
	return typeof value === typeof fallback;
}

// Merges the stored settings over the defaults. A stored value of the wrong type (hand-edited, or left by an
// older version) falls back to its default instead of breaking the code that reads it. Unknown keys are kept.
function mergeConfig(stored) {
	if (!stored || typeof stored !== "object" || Array.isArray(stored)) return { ...DEFAULT_CONFIG };
	const merged = { ...DEFAULT_CONFIG, ...stored };
	for (const [key, fallback] of Object.entries(DEFAULT_CONFIG)) {
		if (key in stored && !isUsable(stored[key], fallback)) {
			logWarn(`Ignoring invalid saved setting "${key}"`);
			merged[key] = Array.isArray(fallback) ? [...fallback] : fallback;
		}
	}
	return merged;
}

function loadConfig() {
	try {
		return mergeConfig(JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}"));
	} catch {
		return { ...DEFAULT_CONFIG };
	}
}

export let config = loadConfig();

export function saveConfig(patch) {
	config = { ...config, ...patch };
	try {
		localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
	} catch (error) {
		logWarn("Failed to save config", error);
	}
}

// Drop the saved settings entirely and go back to the defaults.
export function resetConfig() {
	try {
		localStorage.removeItem(CONFIG_KEY);
	} catch (error) {
		logWarn("Failed to remove config", error);
	}
	config = mergeConfig({});
}