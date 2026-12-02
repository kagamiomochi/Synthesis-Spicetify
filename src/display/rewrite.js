// Rewriting the text and cover of Spotify's rows, and scheduling it.

import { ART_RETRY_DELAYS, isHiddenByTakeover, placeArt, retryArt, rewritten, sweepArt, syncLocalImagesWithin } from "./art.js";
import { lookupDisplay } from "./lookup.js";
import { findTextNode, isOwnUi } from "./nodes.js";
import { PLACEHOLDER_ALBUM, cleanTag, parsePlaceholderAlbum } from "../placeholders/tags.js";

// The row of a tracklist (playlist, local files) that shows a placeholder: its album text is the identity
// ("Synthesis <key>"), so it is swapped for the real album and the real cover is laid over the cover slot.
// The title and artist text of such a row is already the real one. Rows outside a tracklist (queue, player
// bar, now playing panel) have no album text to recognise a placeholder by, so they are left as Spotify draws
// them.
function rewriteAlbumNode(node, text) {
	if (!parsePlaceholderAlbum(text)) return;
	const owner = node.parentElement;
	if (!owner || isOwnUi(owner)) return;
	const row = owner.closest('[data-testid="tracklist-row"], [role="row"]');
	if (!row) return;
	const key = text.slice(PLACEHOLDER_ALBUM.length + 1);
	const info = lookupDisplay(key);
	if (!info) return; // fetchDisplay reschedules the rewrite once it knows

	node.nodeValue = info.album || PLACEHOLDER_ALBUM;
	attachRowArt(row, info, 0);
}

// Lays the cover over the title's slot of a row. A reused row may not show the new title yet, so a few tries follow.
function attachRowArt(row, info, attempt) {
	if (!row.isConnected) return;
	const titleNode = findTextNode(row, cleanTag(info.title));
	if (!titleNode || isOwnUi(titleNode.parentElement)) {
		if (attempt < 5) setTimeout(() => attachRowArt(row, info, attempt + 1), 120 * (attempt + 1));
		return;
	}
	const hidden = isHiddenByTakeover(titleNode);
	const entry = { title: titleNode.nodeValue, art: hidden ? null : placeArt(titleNode, row, info), scope: row, info };
	rewritten.set(titleNode, entry);
	if (!entry.art && !hidden) {
		ART_RETRY_DELAYS.forEach((delay, i) => setTimeout(() => retryArt(titleNode, i === ART_RETRY_DELAYS.length - 1), delay));
	}
}

// If this text node is a placeholder's album tag, swap in the real album and cover. Only nodeValue is changed, so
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
	syncLocalImagesWithin(root);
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
		sweepArt();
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

	// Spotify reuses rows and sets the src of an <img> again: such an image is looked at again.
	new MutationObserver((mutations) => {
		for (const mutation of mutations) if (mutation.target.tagName === "IMG") rewriteQueue.add(mutation.target);
		if (rewriteQueue.size) scheduleDisplayRewrite();
	}).observe(document.body, { attributes: true, attributeFilter: ["src", "srcset"], subtree: true });

	scheduleDisplayRewrite(true);
}
