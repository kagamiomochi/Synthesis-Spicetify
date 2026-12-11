// Rewriting the text of Spotify's rows, and scheduling it.

import { lookupDisplay } from "./lookup.js";
import { isOwnUi } from "./nodes.js";
import { PLACEHOLDER_ALBUM, keyOfAlbum } from "../placeholders/tags.js";

// The row of a tracklist (playlist, local files) that shows a placeholder: its album text is the identity
// ("Synthesis <key>"), so it is swapped for the real album. The title and artist text of such a row is already
// the real one. Rows outside a tracklist (queue, player bar, now playing panel) have no album text to
// recognise a placeholder by, so they are left as Spotify draws them.
function rewriteAlbumNode(node, text) {
	const key = keyOfAlbum(text);
	if (!key) return;
	const owner = node.parentElement;
	if (!owner || isOwnUi(owner)) return;
	if (!owner.closest('[data-testid="tracklist-row"], [role="row"]')) return;
	const info = lookupDisplay(key);
	if (!info) return; // fetchDisplay reschedules the rewrite once it knows
	node.nodeValue = info.album || PLACEHOLDER_ALBUM;
}

// If this text node is a placeholder's album tag, swap in the real album. Only nodeValue is changed, so
// React keeps owning the node and simply overwrites it when the row is reused.
function rewriteTextNode(node) {
	const text = node.nodeValue?.trim();
	if (text) rewriteAlbumNode(node, text);
}

function rewriteWithin(root) {
	if (root.nodeType === Node.TEXT_NODE) {
		rewriteTextNode(root);
		return;
	}
	if (root.nodeType !== Node.ELEMENT_NODE) return;
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	const found = [];
	for (let node = walker.nextNode(); node; node = walker.nextNode()) found.push(node);
	for (const node of found) rewriteTextNode(node);
}

const rewriteQueue = new Set();
let rewriteScheduled = false;
let rewriteAll = false;

export function scheduleDisplayRewrite(everything = false) {
	if (everything) rewriteAll = true;
	if (rewriteScheduled) return;
	rewriteScheduled = true;
	requestAnimationFrame(() => {
		rewriteScheduled = false;
		const nodes = [...rewriteQueue];
		rewriteQueue.clear();
		if (rewriteAll) {
			rewriteAll = false;
			rewriteWithin(document.body);
			return;
		}
		for (const node of nodes) if (node.isConnected) rewriteWithin(node);
	});
}
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initRewrite() {
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type === "characterData") rewriteQueue.add(mutation.target);
			else for (const node of mutation.addedNodes) rewriteQueue.add(node);
		}
		if (rewriteQueue.size) scheduleDisplayRewrite();
	}).observe(document.body, { childList: true, subtree: true, characterData: true });

	scheduleDisplayRewrite(true);
}