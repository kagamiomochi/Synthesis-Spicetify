// Images, with a Blob URL fallback fetched through libcurl when <img> is blocked.

import { curlFetch } from "./net/curl.js";

export const imageCache = new Map();

export function loadImage(img, url) {
	img.dataset.wanted = url || "";
	if (!url) {
		// No cover: do not keep showing the previous track's picture in a reused <img>.
		img.removeAttribute("src");
		return;
	}
	if (imageCache.has(url)) {
		img.src = imageCache.get(url);
		return;
	}
	// Assigned (not added) so that a reused <img> only ever has the handler of the URL it loads right now.
	img.onerror = async () => {
		if (img.dataset.fallback === url) return;
		img.dataset.fallback = url;
		try {
			const res = await curlFetch(url);
			const blobUrl = URL.createObjectURL(await res.blob());
			imageCache.set(url, blobUrl);
			if (img.dataset.wanted === url) img.src = blobUrl; // the <img> may have moved on to another cover
		} catch {
			// leave the placeholder
		}
	};
	img.src = url;
}

// Shows the cover of a track in ui.cover, unless it already shows that URL.
export function setCover(ui, url) {
	if (ui.lastCoverUrl === url) return;
	ui.lastCoverUrl = url;
	ui.cover.removeAttribute("data-fallback");
	loadImage(ui.cover, url);
}