// Small helpers without dependencies on the rest of the extension.

import { t } from "./i18n/index.js";
import { recordLog } from "./log.js";

// The log helpers live in log.js (which has no dependencies); they are exported from here as well.
export { debug, debugError } from "./log.js";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Formats whole seconds as m:ss.
const mmss = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Track length of a result row; empty while unknown.
export function formatTime(ms) {
	if (!Number.isFinite(ms) || ms <= 0) return "";
	return mmss(Math.round(ms / 1000));
}

export const notify = (message, isError = false) => {
	if (isError) recordLog("error", "notice", [message]); // what the user was told, for the bug report
	return Spicetify.showNotification(message, isError);
};

// Opens a URL in the default external browser. The return value is not checked: the Spotify client may
// return null even when the browser opened, and a fallback would open a second tab.
export function openExternal(url) {
	if (url) window.open(url, "_blank", "noopener,noreferrer");
}

export const abortError = () => new DOMException("Aborted", "AbortError");

const rangesText = (ranges) =>
	Array.from({ length: ranges.length }, (_, i) => `${ranges.start(i).toFixed(2)}-${ranges.end(i).toFixed(2)}`).join(", ") || "(none)";
export const audioStateText = (el) =>
	`time ${el.currentTime.toFixed(2)}, readyState ${el.readyState}, networkState ${el.networkState}, buffered ${rangesText(el.buffered)}`;

export function throwIfAborted(signal) {
	if (signal?.aborted) throw abortError();
}

export function withTimeout(promise, ms, label) {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => reject(new Error(`${label || "operation"} timed out`)), ms);
		promise.then(
			(value) => {
				clearTimeout(timer);
				resolve(value);
			},
			(error) => {
				clearTimeout(timer);
				reject(error);
			}
		);
	});
}

export async function copyText(text) {
	try {
		await navigator.clipboard.writeText(text);
	} catch {
		try {
			Spicetify.Platform.ClipboardAPI.copy(text);
		} catch {
			return;
		}
	}
	notify(t("copied"));
}