// The texts that the settings copy for a bug report: the setup, then the log (see log.js) or the results of
// the connection test.

import { config } from "./config.js";
import { VERSION } from "./constants.js";
import { lang } from "./i18n/index.js";
import { getLogText, sanitize } from "./log.js";
import { getActiveWisp } from "./net/curl.js";
import { state } from "./playback/state.js";

const onOff = (value) => (value ? "on" : "off");

// Settings that explain how the extension behaves. The ListenBrainz token and the other secrets are left out.
function withSetup(body) {
	const header = [
		`Synthesis Spicetify ${VERSION}`,
		`Spotify ${Spicetify.Platform?.version ?? "unknown"}, ${navigator.userAgent}`,
		`Language: ${lang}`,
		`Playback: ${onOff(config.playbackEnabled)}${config.publicPlayback ? " (public Wisp)" : ""}, status: ${state.status}`,
		`Wisp in use: ${getActiveWisp() || "none yet"}`,
		`Wisp servers: ${config.wispServers.join(", ")}; local: ${config.localWisp}`,
		`Clients: ${config.clients.join(", ")}`,
		`Features: recommend ${onOff(config.autoRecommend)}, prefetch ${onOff(config.prefetchNext)}, equalizer ${onOff(config.equalizerEnabled)}, lyrics ${onOff(config.lyricsEnabled)}, scrobble ${onOff(config.scrobbleEnabled)}`,
	];
	return sanitize(`${header.join("\n")}\n\n${body}\n`);
}

export function buildReport() {
	return withSetup(getLogText() || "(the log is empty)");
}

// The test writes only to the dialog, not to the log, so its lines are passed in.
export function buildTestReport(result) {
	return withSetup(`Connection test:\n${result.trimEnd()}`);
}
