// Startup: starts every part, then registers the settings entry.
//
// The timers, listeners and observers of each part used to start while the single file was loading, in the
// order of the file. They are started here in that same order.

import { config } from "./config.js";
import { VERSION } from "./constants.js";
import { initRewrite } from "./display/rewrite.js";
import { initPlaylist } from "./handoff/playlist.js";
import { runInstallCheck } from "./install-check.js";
import { initWatch } from "./handoff/watch.js";
import { initControl } from "./playback/control.js";
import { initEqualizer } from "./playback/equalizer.js";
import { initLyrics } from "./lyrics/view.js";
import { initVideo } from "./video/card.js";
import { initEvents } from "./playback/events.js";
import { initMediaSession } from "./playback/media-session.js";
import { initRecommend } from "./playback/recommend.js";
import { initSync } from "./playback/sync.js";
import { initHome, syncHome } from "./ui/home.js";
import { initPage, renderSearch } from "./ui/search/page.js";
import { initShare } from "./ui/share.js";
import { initStyles } from "./ui/styles.js";
import { runDiagnostics } from "./diagnostics.js";
import { restoreLastTrack } from "./handoff/restore.js";
import { t } from "./i18n/index.js";
import { cleanupPlaceholders, reportCleanup } from "./placeholders/cleanup.js";
import { state } from "./playback/state.js";
import { providers, resetNetwork } from "./providers/index.js";
import { probePublicPlayback } from "./providers/youtube/probe.js";
import { initScrobbler } from "./scrobble/scrobbler.js";
import { openSettings } from "./ui/settings/index.js";
import { notify } from "./util.js";
import { initErrorLog, logError, logInfo, logWarn } from "./log.js";

// Runs one part of the startup. A part that fails is logged and skipped, so that it cannot keep the others
// (search, playback, the settings entry) from starting.
function run(name, fn) {
	try {
		const result = fn();
		// restoreLastTrack() is async: its rejection must not go unhandled either.
		if (result && typeof result.catch === "function") {
			result.catch((error) => logError(`${name} failed`, error));
		}
	} catch (error) {
		logError(`${name} failed to start`, error);
	}
}

export function start() {
	run("error log", initErrorLog);
	// First, so that the settings (and the connection test) stay reachable even if another part fails below.
	run("settings menu", () => new Spicetify.Menu.Item(t("menu"), false, () => openSettings()).register());

	run("media session", initMediaSession);
	run("playback control", initControl);
	run("equalizer", initEqualizer);
	run("sync", initSync);
	run("recommend", initRecommend);
	run("events", initEvents);
	run("lyrics", initLyrics);
	run("video", initVideo);
	run("scrobbler", initScrobbler);
	run("playlist", initPlaylist);
	run("watch", initWatch);
	run("display rewrite", initRewrite);
	run("styles", initStyles);
	run("search page", initPage);
	run("home", initHome);
	run("share menu", initShare);

	// Warm up the heavy libraries while the app is idle so the first search feels fast.
	(window.requestIdleCallback || ((fn) => setTimeout(fn, 4000)))(() => {
		for (const provider of Object.values(providers)) {
			Promise.resolve()
				.then(() => provider.warmUp?.())
				.catch((error) => logWarn(`${provider.label} warm-up failed`, error));
		}
	});

	// Once, right after installing: switch playback on if it works over the public Wisp.
	run("install check", () =>
		runInstallCheck({
			probe: probePublicPlayback,
			onEnabled: () => {
				resetNetwork();
				renderSearch();
				syncHome();
				notify(t("playbackOnPublicToast"));
			},
		})
	);

	// Bring back the track of the last session (paused, at its saved position).
	run("restore last track", restoreLastTrack);

	// Tidy up leftover placeholder files a while after startup, once Spotify's playlists and queue can be read.
	setTimeout(() => {
		if (!config.autoCleanup || !config.playbackEnabled || !config.placeholderFolder) return;
		run("placeholder cleanup", () => cleanupPlaceholders().then((result) => reportCleanup(result, false)));
	}, 30000);

	window.SynthesisSpicetify = { version: VERSION, state, get config() { return config; }, providers, runDiagnostics, restoreLastTrack };

	logInfo(`${VERSION} loaded`);
}
