// User settings: defaults, loading, saving and resetting (kept in localStorage).

import { CONFIG_KEY } from "./constants.js";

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
	// Report the songs played with Synthesis to ListenBrainz (see scrobble/scrobbler.js). Needs the user token.
	scrobbleEnabled: false,
	// Also report Spotify's own tracks (not only the ones played with Synthesis).
	scrobbleSpotify: true,
	listenbrainzToken: "",
};

function loadConfig() {
	try {
		const stored = JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}");
		return { ...DEFAULT_CONFIG, ...stored };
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
		console.warn("[Synthesis Spicetify] Failed to save config", error);
	}
}

// Drop the saved settings entirely and go back to the defaults.
export function resetConfig() {
	try {
		localStorage.removeItem(CONFIG_KEY);
	} catch (error) {
		console.warn("[Synthesis Spicetify] Failed to remove config", error);
	}
	config = { ...DEFAULT_CONFIG };
}