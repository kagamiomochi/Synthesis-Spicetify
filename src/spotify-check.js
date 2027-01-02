// The Spotify side of the connection test: are the internal APIs and page elements that the extension uses
// still there? It only looks, and calls none of the APIs.

import {
	ANCHOR_SELECTORS,
	COVER_SELECTOR,
	MAIN_VIEW_SELECTOR,
	NOW_PLAYING_SELECTOR,
	NPV_ROOT_SELECTOR,
	SCROLL_SELECTORS,
	SHELF_SELECTORS,
} from "./spotify-ui.js";

const APIS = {
	LocalFilesAPI: ["getIsEnabled", "setIsEnabled", "getSources", "addFolder", "browseForFolder", "getTracks"],
	PlayerAPI: ["addToQueue", "insertIntoQueue", "removeFromQueue"],
	PlaylistAPI: ["add", "getContents"],
	RootlistAPI: ["getContents"],
	LibraryAPI: ["getTracks"],
	ClipboardAPI: ["copy"],
	EqualizerAPI: [],
};

// [label, selectors, when it is expected]. An element without "when" is on every screen.
const ELEMENTS = [
	["main view", [MAIN_VIEW_SELECTOR]],
	["scroll area", SCROLL_SELECTORS],
	["player bar buttons", ANCHOR_SELECTORS],
	["now playing widget", [NOW_PLAYING_SELECTOR], "only while a track is loaded"],
	["Now Playing panel", [NPV_ROOT_SELECTOR], "only while the panel is open"],
	["panel cover art", [COVER_SELECTOR], "only while the panel is open"],
	["home shelf", SHELF_SELECTORS, "only on the home page"],
];

export function checkSpotify(log, { spicetify = globalThis.Spicetify, doc = globalThis.document } = {}) {
	const line = (ok, label, detail) => log(`[${ok ? "OK" : "NG"}] ${label}${detail ? ` (${detail})` : ""}`);

	for (const [name, methods] of Object.entries(APIS)) {
		const api = spicetify?.Platform?.[name];
		const missing = api ? methods.filter((method) => typeof api[method] !== "function") : [];
		line(api && !missing.length, name, api ? missing.length && `missing: ${missing.join(", ")}` : "not found");
	}
	line(Array.isArray(spicetify?.Queue?.nextTracks), "Queue.nextTracks");
	const events = spicetify?.Player?.origin?._events ?? spicetify?.Platform?.PlayerAPI?._events;
	line(typeof events?.addListener === "function", "queue events");
	line(typeof spicetify?.GraphQL?.Request === "function" && Boolean(spicetify.GraphQL.Definitions?.searchModalResults), "GraphQL search");

	for (const [label, selectors, when] of ELEMENTS) {
		const index = selectors.findIndex((selector) => doc.querySelector(selector));
		if (index >= 0) line(true, label, index > 0 && label === "scroll area" && "fallback selector");
		else if (when) log(`[--] ${label} (not on this screen, ${when})`);
		else line(false, label, "not found");
	}
}
