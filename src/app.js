// Startup: starts every part, then registers the settings entry.
//
// The timers, listeners and observers of each part used to start while the single file was loading, in the
// order of the file. They are started here in that same order.

import { config } from "./config.js";
import { VERSION } from "./constants.js";
import { initRewrite } from "./display/rewrite.js";
import { initPlaylist } from "./handoff/playlist.js";
import { initWatch } from "./handoff/watch.js";
import { initControl } from "./playback/control.js";
import { initEvents } from "./playback/events.js";
import { initMediaSession } from "./playback/media-session.js";
import { initRecommend } from "./playback/recommend.js";
import { initSync } from "./playback/sync.js";
import { initHome } from "./ui/home.js";
import { initPage } from "./ui/search/page.js";
import { initStyles } from "./ui/styles.js";
import { runDiagnostics } from "./diagnostics.js";
import { restoreLastTrack } from "./handoff/restore.js";
import { t } from "./i18n/index.js";
import { cleanupPlaceholders, reportCleanup } from "./placeholders/cleanup.js";
import { state } from "./playback/state.js";
import { providers } from "./providers/index.js";
import { initScrobbler } from "./scrobble/scrobbler.js";
import { openSettings } from "./ui/settings/index.js";

export function start() {
	initMediaSession();
	initControl();
	initSync();
	initRecommend();
	initEvents();
	initScrobbler();
	initPlaylist();
	initWatch();
	initRewrite();
	initStyles();
	initPage();
	initHome();

	try {
		new Spicetify.Menu.Item(t("menu"), false, () => openSettings()).register();
	} catch (error) {
		console.warn("[Synthesis Spicetify] Failed to register menu item", error);
	}

	// Warm up the heavy libraries while the app is idle so the first search feels fast.
	(window.requestIdleCallback || ((fn) => setTimeout(fn, 4000)))(() => {
		for (const provider of Object.values(providers)) {
			Promise.resolve()
				.then(() => provider.warmUp?.())
				.catch((error) => console.warn(`[Synthesis Spicetify] ${provider.label} warm-up failed`, error));
		}
	});

	// Bring back the track of the last session (paused, at its saved position).
	restoreLastTrack();

	// Tidy up leftover placeholder files a while after startup, once Spotify's playlists and queue can be read.
	setTimeout(() => {
		if (!config.autoCleanup || !config.playbackEnabled || !config.placeholderFolder) return;
		cleanupPlaceholders().then((result) => reportCleanup(result, false));
	}, 30000);

	window.SynthesisSpicetify = { version: VERSION, state, get config() { return config; }, providers, runDiagnostics, restoreLastTrack };

	console.log(`[Synthesis Spicetify] ${VERSION} loaded`);
}
