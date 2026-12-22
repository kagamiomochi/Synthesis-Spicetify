// The one-time check after installing: if playback already works over the public Wisp, it is switched on.

import { config, saveConfig } from "./config.js";
import { CONFIG_KEY } from "./constants.js";
import { logWarn } from "./log.js";

const CHECK_KEY = "synthesis-spicetify:install-check";

let running = null; // { abort, promise } while the check is in flight

// Right after installing nothing is saved. Whoever has saved settings has already used the extension,
// and may have switched playback off on purpose.
function isFreshInstall() {
	try {
		return localStorage.getItem(CHECK_KEY) === null && localStorage.getItem(CONFIG_KEY) === null;
	} catch {
		return false;
	}
}

function markChecked() {
	try {
		localStorage.setItem(CHECK_KEY, "done");
	} catch (error) {
		logWarn("Failed to remember the install check", error);
	}
}

// Runs `probe(signal)` once per install and enables playback when it resolves with true, then calls onEnabled().
// Resolves with true only when it enabled playback. A check that did not finish (offline, Spotify closed) is
// run again at the next start.
export function runInstallCheck({ probe, onEnabled }) {
	if (running) return running.promise;
	if (config.playbackEnabled || !isFreshInstall() || globalThis.navigator?.onLine === false) return Promise.resolve(false);
	const abort = new AbortController();
	const promise = (async () => {
		let ok = false;
		try {
			ok = await probe(abort.signal);
		} catch (error) {
			if (!abort.signal.aborted) logWarn("The install check failed", error);
		}
		if (abort.signal.aborted) return false; // the user took over
		markChecked();
		if (!ok || config.playbackEnabled) return false;
		saveConfig({ playbackEnabled: true, publicPlayback: true });
		onEnabled();
		return true;
	})().finally(() => {
		if (running?.abort === abort) running = null;
	});
	running = { abort, promise };
	return promise;
}

// The check in flight, or null.
export const pendingInstallCheck = () => running?.promise ?? null;

// The user operated the playback switch: their choice wins and the check is not repeated.
export function cancelInstallCheck() {
	if (!running) return;
	running.abort.abort();
	running = null;
	markChecked();
}
