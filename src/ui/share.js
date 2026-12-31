// Sharing a placeholder: gives the link of the original track instead of Spotify's local file link.

import { t } from "../i18n/index.js";
import { logWarn } from "../log.js";
import { keyOfLocalUri } from "../placeholders/cleanup.js";
import { parsePlaceholderTitle, placeholderTitle } from "../placeholders/tags.js";
import { placeholderTracks, savedTracks } from "../playback/saved.js";
import { providers } from "../providers/index.js";
import { copyText, notify } from "../util.js";

// The original track's page, or null when it cannot be determined.
function sourceUrl(uri) {
	const key = keyOfLocalUri(uri);
	const parsed = key && parsePlaceholderTitle(key);
	if (!parsed) return null;
	// Matched by key, because Spotify may encode the URI differently from the stored one.
	const known = [...placeholderTracks.values(), ...Object.values(savedTracks)].filter((track) => providers[track?.provider] && placeholderTitle(track) === key);
	const track = known.find((entry) => entry.url) ?? known[0] ?? { provider: parsed.provider.id, id: parsed.id };
	return parsed.provider.openUrl(track) || null;
}

const LOCAL_LINK_RE = /^https:\/\/open\.spotify\.com\/local\/([^?#]+)/;

// Replaces a placeholder's local file link with the original track's link. Any other text is returned as is.
export function rewriteShareText(text) {
	const path = typeof text === "string" ? LOCAL_LINK_RE.exec(text)?.[1] : null;
	return (path && sourceUrl(`spotify:local:${path.split("/").join(":")}`)) || text;
}

// The same replacement for a ClipboardItem. The data stays a promise, so that write() is still called within the
// click's user gesture.
function rewriteShareItem(item) {
	if (!item?.types?.includes("text/plain")) return item;
	const read = async (type) => {
		const blob = await item.getType(type);
		return type === "text/plain" ? new Blob([rewriteShareText(await blob.text())], { type }) : blob;
	};
	return new ClipboardItem(Object.fromEntries(item.types.map((type) => [type, read(type)])));
}

// Spotify's share button only copies a link, so the clipboard writers are wrapped.
function hookClipboard(target, method, rewrite = rewriteShareText) {
	const original = target?.[method];
	if (typeof original !== "function") return;
	try {
		target[method] = function (data, ...rest) {
			return original.call(this, rewrite(data), ...rest);
		};
	} catch (error) {
		logWarn("could not hook the clipboard", method, error);
	}
}

export function initShare() {
	hookClipboard(Spicetify.Platform?.ClipboardAPI, "copy");
	hookClipboard(navigator.clipboard, "writeText");
	// The share button of the now playing view uses this one.
	hookClipboard(navigator.clipboard, "write", (items) => Array.from(items, rewriteShareItem));
	new Spicetify.ContextMenu.Item(
		t("copySourceLink"),
		([uri]) => {
			const url = sourceUrl(uri);
			if (url) copyText(url);
			else notify(t("noSourceLink"));
		},
		(uris) => uris.length === 1 && Boolean(keyOfLocalUri(uris[0]))
	).register();
}
