// Cover art for placeholders.

import { lookupDisplay } from "./lookup.js";
import { imageCache, loadImage } from "../images.js";
import { parsePlaceholderTitle } from "../placeholders/tags.js";
import { providers } from "../providers/index.js";

// URL of the stored cover at about the size it is shown at (for the services whose cover URLs take a size).
function sizedThumbnail(url, cssSize) {
	const wanted = Math.max(226, Math.min(1200, Math.ceil((cssSize * (window.devicePixelRatio || 1)) / 64) * 64));
	for (const provider of Object.values(providers)) {
		const resized = provider.resizeThumbnail?.(url, wanted);
		if (resized) return resized;
	}
	return url;
}

// ---- In-place covers: Spotify's own <img> of a placeholder ----
// Every new placeholder file carries a provisional picture, which Spotify draws as an <img> whose src is
// "spotify:localfileimage:<folder>/<key>-<seconds>.v2.mp3" in every place (tracklist rows, queue, now playing
// panel, player bar). The key is in the URL, so these images are found by their src alone, whatever text
// the place shows. The real cover is swapped in as the src: nothing is laid over it, and it keeps Spotify's
// size, radius and layout. The old picture stays on screen until the new one has loaded. When Spotify
// writes its own src again (a reused row, a late reload) the image is looked at again, see syncLocalImage.
// A placeholder file without the picture (made by an older version) is left as Spotify draws it.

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

// Puts the cover of info into an <img>. A thumbnail with black bars (letterbox) is cropped with object-view-box.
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
