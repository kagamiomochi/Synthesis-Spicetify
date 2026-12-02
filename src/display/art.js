// Cover art for placeholders.

import { lookupDisplay } from "./lookup.js";
import { countIdNodes } from "./nodes.js";
import { h } from "../dom.js";
import { imageCache, loadImage } from "../images.js";
import { parsePlaceholderTitle } from "../placeholders/tags.js";
import { providers } from "../providers/index.js";

// ---- Cover art for placeholders ----
// Spotify shows a generic icon for a local file. The real cover is laid over that slot as a separate element
// (Spotify's own nodes are left alone), and removed again as soon as the row shows something else.

export const rewritten = new WeakMap(); // rewritten title text node -> { title, art }

let artFailReason = ""; // why the last placeArt() call gave up, for the console hint below

export const ART_RETRY_DELAYS = [120, 350, 800, 1600, 3200]; // ms after the first attempt, see retryArt()

// A cover slot is the cover image itself, or the tile around a placeholder icon.
function slotOf(el, titleNode) {
	const parent = el.parentElement;
	if (el.tagName.toLowerCase() === "svg" && parent && !parent.contains(titleNode)) return parent;
	return el;
}

// The biggest cover slot that comes before the title: inside the title's cell in a tracklist row, otherwise
// (queue, now playing panel) inside the nearest ancestor that holds only this track. The biggest one wins,
// so that small icons next to the cover (buttons, badges) are not mistaken for it.
function findCoverSlot(titleNode, scope) {
	const owner = titleNode.parentElement;
	const containers = [];
	const cell = owner.closest('[aria-colindex="2"]');
	if (cell && scope.contains(cell)) containers.push(cell);
	else {
		for (let el = owner, depth = 0; el && el !== document.body && depth < 14; el = el.parentElement, depth++) {
			if (countIdNodes(el, titleNode) !== 0) break;
			containers.push(el);
		}
	}
	for (const container of containers) {
		let best = null;
		let bestArea = 0;
		for (const el of container.querySelectorAll("img, svg")) {
			if (el.closest(".ss-art")) continue;
			if (!(el.compareDocumentPosition(titleNode) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
			const slot = slotOf(el, titleNode);
			const rect = slot.getBoundingClientRect();
			if (rect.width * rect.height > bestArea) {
				best = slot;
				bestArea = rect.width * rect.height;
			}
		}
		if (best) return best;
	}
	return null;
}

// URL of the stored cover at about the size it is shown at (for the services whose cover URLs take a size).
function sizedThumbnail(url, cssSize) {
	const wanted = Math.max(226, Math.min(1200, Math.ceil((cssSize * (window.devicePixelRatio || 1)) / 64) * 64));
	for (const provider of Object.values(providers)) {
		const resized = provider.resizeThumbnail?.(url, wanted);
		if (resized) return resized;
	}
	return url;
}

// A plain thumbnail can be a small picture with black bars (YouTube's is). For a big cover, swap in the
// full-size frame when the service has one (it has no bars, so the crop that hides them is dropped as well).
function upgradeLetterboxThumbnail(art, img, url) {
	let better = null;
	for (const provider of Object.values(providers)) {
		better = provider.upgradeThumbnail?.(url) ?? null;
		if (better) break;
	}
	if (!better) return;
	const probe = new Image();
	probe.onload = () => {
		// A missing full-size frame comes back as a tiny placeholder picture.
		if (probe.naturalWidth < 640 || !art.isConnected) return;
		art.classList.remove("ss-letterbox");
		loadImage(img, better);
	};
	probe.src = better;
}

// ---- In-place covers: Spotify's own <img> of a placeholder ----
// Every new placeholder file carries a provisional picture, which Spotify draws as an <img> whose src is
// "spotify:localfileimage:<folder>/<key>-<seconds>.v2.mp3" in every place (tracklist rows, queue, now playing
// panel, player bar). The key is in the URL, so these images are found by their src alone, whatever text
// the place shows. The real cover is swapped in as the src: nothing is laid over it, and it keeps Spotify's
// size, radius and layout. The old picture stays on screen until the new one has loaded. When Spotify
// writes its own src again (a reused row, a late reload) the image is looked at again, see syncLocalImage.

const LOCAL_IMAGE_PREFIX = "spotify:localfileimage:";
const LOCAL_IMAGE_SELECTOR = `img[src^="${LOCAL_IMAGE_PREFIX}"], img[srcset*="${LOCAL_IMAGE_PREFIX}"]`;
const CAN_VIEW_BOX = typeof CSS !== "undefined" && Boolean(CSS.supports?.("object-view-box", "inset(0)"));

// The key of the placeholder that a local file image URL belongs to, or null.
function placeholderKeyOfImageUrl(url) {
	if (!url || !url.startsWith(LOCAL_IMAGE_PREFIX)) return null;
	let path;
	try {
		path = decodeURIComponent(url.slice(LOCAL_IMAGE_PREFIX.length));
	} catch {
		return null;
	}
	const match = /([^/\\]+)-\d+\.v2\.mp3$/.exec(path);
	return match && parsePlaceholderTitle(match[1]) ? match[1] : null;
}

// Puts the cover of info into an <img>. A thumbnail with black bars (letterbox) is cropped with
// object-view-box, which is the same crop the overlay does by scaling.
function applyCover(img, info, key) {
	const rect = img.getBoundingClientRect();
	const url = sizedThumbnail(info.thumbnail, Math.max(rect.width, rect.height));
	img.removeAttribute("srcset"); // a srcset would win over the new src
	img.style.setProperty("object-fit", "cover");
	if (info.letterbox && CAN_VIEW_BOX) img.style.setProperty("object-view-box", "inset(12.5% 0)");
	else img.style.removeProperty("object-view-box");
	img._ssSwap = { key, url };
	loadImage(img, url);
}

function releaseLocalImage(img) {
	img._ssSwap = null;
	img.style.removeProperty("object-view-box");
	img.style.removeProperty("object-fit");
}

const firstSrcsetUrl = (srcset) => (srcset || "").split(",")[0].trim().split(/\s+/)[0];

// Looks at one <img>: a placeholder's local file picture gets the real cover; an <img> that we changed
// earlier and Spotify has since pointed at something else is let go.
function syncLocalImage(img) {
	const state = img._ssSwap;
	const src = img.getAttribute("src");
	const srcset = img.getAttribute("srcset");
	if (state && !srcset && (src === state.url || src === imageCache.get(state.url))) return; // our own write
	const key = placeholderKeyOfImageUrl(src) ?? placeholderKeyOfImageUrl(firstSrcsetUrl(srcset));
	const info = key && lookupDisplay(key); // an unknown key is looked up, and the pass runs again when it is known
	if (info?.thumbnail) {
		applyCover(img, info, key);
		return;
	}
	if (state) releaseLocalImage(img);
}

export function syncLocalImagesWithin(root) {
	if (root.tagName === "IMG") syncLocalImage(root);
	for (const img of root.querySelectorAll(LOCAL_IMAGE_SELECTOR)) syncLocalImage(img);
}

// The slot found by placeArt is Spotify's <img> (an older placeholder file or a row whose key is known from
// its text): the cover is put in place. Returns a marker for the callers, or null when the slot is an icon
// and the overlay has to be used.
function swapSlotImage(slot, rect, info, titleNode) {
	if (slot.tagName.toLowerCase() !== "img") return null;
	applyCover(slot, info, null);
	return { inPlace: true, img: slot };
}

export function placeArt(titleNode, scope, info) {
	if (!info.thumbnail) {
		artFailReason = "no thumbnail URL";
		return null;
	}
	const slot = findCoverSlot(titleNode, scope);
	if (!slot) {
		artFailReason = "no cover slot found before the title (or it has no size yet)";
		return null;
	}
	const host = slot.parentElement;
	if (!host) {
		artFailReason = "cover slot has no parent";
		return null;
	}
	// Drop an old cover first: it may have resized this very slot.
	for (const old of host.querySelectorAll(":scope > .ss-art")) removeArt(old);
	let rect = slot.getBoundingClientRect();
	if (rect.width < 16 || rect.height < 16) {
		artFailReason = `cover slot too small (${Math.round(rect.width)}x${Math.round(rect.height)})`;
		return null;
	}
	const swapped = swapSlotImage(slot, rect, info, titleNode);
	if (swapped) return swapped;
	// The now playing panel shows a wide, short box for a local file: make it square so the cover fits.
	let slotHeight = null;
	if (rect.width > rect.height * 1.5) {
		slotHeight = slot.style.height;
		slot.style.height = `${rect.width}px`;
		rect = slot.getBoundingClientRect();
	}
	if (getComputedStyle(host).position === "static") host.style.position = "relative";
	const hostRect = host.getBoundingClientRect();

	// Thumbnails are stored small (226px), which looks blurry in a big cover such as the now playing panel.
	const size = Math.max(rect.width, rect.height);
	const img = h("img", { alt: "" });
	loadImage(img, sizedThumbnail(info.thumbnail, size));
	const left = rect.left - hostRect.left - host.clientLeft;
	const top = rect.top - hostRect.top - host.clientTop;
	const art = h(
		"div",
		{ class: info.letterbox ? "ss-art ss-letterbox" : "ss-art", style: `left:${left}px;top:${top}px;width:${rect.width}px;height:${rect.height}px` },
		img
	);
	if (info.letterbox && size * (window.devicePixelRatio || 1) > 240) upgradeLetterboxThumbnail(art, img, info.thumbnail);
	art._titleNode = titleNode;
	art._slot = slot;
	art._slotHeight = slotHeight;
	host.append(art);
	return art;
}

// Compact outline of an element (tags, classes, test ids only, no text) for the console hint.
function describeNode(el, depth = 0, max = 7) {
	const attrs = [...el.attributes]
		.filter((a) => a.name === "class" || a.name === "data-testid" || a.name === "aria-colindex" || a.name === "role")
		.map((a) => `${a.name}="${a.value.slice(0, 70)}"`)
		.join(" ");
	const head = `${"  ".repeat(depth)}<${el.tagName.toLowerCase()}${attrs ? " " + attrs : ""}>`;
	if (depth >= max) return head;
	const kids = [...el.children].map((child) => describeNode(child, depth + 1, max)).join("\n");
	return kids ? `${head}\n${kids}` : head;
}

// The cover often cannot be placed on the first try (the row or panel is not laid out yet), so a few
// retries follow the first attempt. The last failure is reported in the console.

// While the takeover is on, Spotify's own now playing widget is hidden with display: none and our own
// cover is shown instead (see syncTakeover), so there is no visible slot to put a cover on.
export function isHiddenByTakeover(node) {
	return document.body.classList.contains("ss-takeover") && Boolean(node.parentElement?.closest("[data-ss-host]"));
}

export function retryArt(node, last) {
	const entry = rewritten.get(node);
	if (!entry || entry.art || !node.isConnected || node.nodeValue !== entry.title || !entry.scope.isConnected) return;
	if (isHiddenByTakeover(node)) return;
	entry.art = placeArt(node, entry.scope, entry.info);
	if (entry.art || !last) return;
	let root = node.parentElement;
	for (let i = 0; i < 8 && root?.parentElement && root.parentElement !== document.body; i++) root = root.parentElement;
	console.warn(`[Synthesis Spicetify] cover art not shown: ${artFailReason}\n${describeNode(root).slice(0, 6000)}`);
}

function removeArt(art) {
	if (art._slotHeight !== null && art._slotHeight !== undefined && art._slot) art._slot.style.height = art._slotHeight;
	art.remove();
}

// Removes covers whose row was reused for another track or has gone away.
export function sweepArt() {
	for (const art of document.querySelectorAll(".ss-art")) {
		const node = art._titleNode;
		const entry = node && rewritten.get(node);
		if (!entry || entry.art !== art || !node.isConnected || node.nodeValue !== entry.title) removeArt(art);
	}
}