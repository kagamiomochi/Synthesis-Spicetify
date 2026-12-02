// Finding the DOM nodes that belong to a placeholder.

import { parsePlaceholderAlbum, parsePlaceholderTitle } from "../placeholders/tags.js";

export function findTextNode(scope, value) {
	const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		if (node.nodeValue.trim() === value) return node;
	}
	return null;
}

// True inside this extension's own UI. <body> is skipped on purpose: it carries "ss-takeover" while a
// non-Spotify track is playing, and that must not count as "inside our UI".
export function isOwnUi(el) {
	for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
		for (const name of el.classList) if (name.startsWith("ss-")) return true;
	}
	return false;
}

// Number of placeholder title tags in scope, not counting `except` (the title being handled, which may
// already have been rewritten when this runs again for a retry).
export function countIdNodes(scope, except) {
	const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
	let count = 0;
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		if (node !== except && (parsePlaceholderTitle(node.nodeValue) || parsePlaceholderAlbum(node.nodeValue))) count++;
	}
	return count;
}
