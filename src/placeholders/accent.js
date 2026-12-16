// The provisional cover of a placeholder: the real cover (coverJpeg), or a plain picture in its accent colour.

import { imageCache } from "../images.js";
import { curlFetch } from "../net/curl.js";
import { debug, logWarn } from "../log.js";

const ACCENT_TIMEOUT_MS = 4000; // a slow cover must not hold up saving or playing a track
const accentCache = new Map(); // cover URL -> [r, g, b], or null when it could not be read

function rgbToHsv(r, g, b) {
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const d = max - min;
	let h = 0;
	if (d) {
		if (max === r) h = ((g - b) / d + 6) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
	}
	return { h: h * 60, s: max ? d / max : 0, v: max / 255 };
}

// Picks the most vivid colour of the picture instead of the average, which turns muddy grey on busy covers.
// Pixels are grouped by hue, each weighted by saturation and brightness; the heaviest group wins.
function accentOf(data) {
	const BUCKETS = 24;
	const buckets = Array.from({ length: BUCKETS }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
	const plain = { w: 0, r: 0, g: 0, b: 0 }; // fallback for covers without any colour (black and white)
	for (let i = 0; i < data.length; i += 4) {
		const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
		if (a < 128) continue;
		const { h, s, v } = rgbToHsv(r, g, b);
		if (v < 0.15) continue; // black bars and shadows
		plain.w++;
		plain.r += r;
		plain.g += g;
		plain.b += b;
		if (s < 0.2) continue;
		const bucket = buckets[Math.floor((h / 360) * BUCKETS) % BUCKETS];
		const w = s * s * v;
		bucket.w += w;
		bucket.r += r * w;
		bucket.g += g * w;
		bucket.b += b * w;
	}
	const best = buckets.reduce((a, b) => (b.w > a.w ? b : a));
	const pick = best.w > 0.5 ? best : plain;
	if (!pick.w) return null;
	let rgb = [pick.r / pick.w, pick.g / pick.w, pick.b / pick.w];
	// Keep it from being so dark that it looks black again
	const top = Math.max(...rgb);
	if (top < 90) rgb = rgb.map((c) => (c * 90) / (top || 1));
	return rgb.map((c) => Math.max(0, Math.min(255, Math.round(c))));
}

// Decodes a cover into an <img>. A canvas that has drawn a cross-origin picture cannot be read back,
// so the picture goes through a blob URL (shared with the image cache).
async function decodeCover(url) {
	let source = imageCache.get(url);
	if (!source) {
		source = URL.createObjectURL(await (await curlFetch(url)).blob());
		imageCache.set(url, source);
	}
	const img = new Image();
	img.src = source;
	await img.decode();
	return img;
}

async function readAccent(url, letterbox) {
	const img = await decodeCover(url);
	const SIZE = 48;
	const ctx = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE }).getContext("2d", { willReadFrequently: true });
	const cropY = letterbox ? img.naturalHeight * 0.125 : 0; // black bars above and below the picture
	ctx.drawImage(img, 0, cropY, img.naturalWidth, img.naturalHeight - cropY * 2, 0, 0, SIZE, SIZE);
	return accentOf(ctx.getImageData(0, 0, SIZE, SIZE).data);
}

// [r, g, b] of the cover's accent colour, or null when there is no cover or it cannot be read in time.
export async function accentColor(url, letterbox = false) {
	if (!url) return null;
	if (accentCache.has(url)) return accentCache.get(url);
	let rgb = null;
	try {
		rgb = await Promise.race([readAccent(url, letterbox), new Promise((resolve) => setTimeout(resolve, ACCENT_TIMEOUT_MS, null))]);
	} catch (error) {
		logWarn("could not read the cover colour", error);
	}
	if (rgb) accentCache.set(url, rgb); // a miss is tried again next time
	return rgb;
}

// A 64 x 64 PNG filled with one colour, as bytes for the ID3 picture frame. Null when it cannot be drawn.
export async function solidPng([r, g, b]) {
	try {
		const canvas = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
		const ctx = canvas.getContext("2d");
		ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
		ctx.fillRect(0, 0, 64, 64);
		const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
		return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
	} catch {
		return null;
	}
}

export const COVER_SIZE = 1200; // px; the longest side of the embedded cover (the source is never upscaled)
const COVER_QUALITY = 0.95;
const COVER_TIMEOUT_MS = 4000; // per candidate

// Fetches and decodes one cover. Unlike decodeCover() it checks the HTTP status (a missing size such as YouTube's
// maxresdefault.jpg answers 404 with a small stand-in picture) and keeps nothing in imageCache: these pictures are
// large and are needed only once, while the cache lives as long as the page.
async function fetchCoverImage(url) {
	const res = await curlFetch(url);
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	const objectUrl = URL.createObjectURL(await res.blob());
	try {
		const img = new Image();
		img.src = objectUrl;
		await img.decode();
		return img; // already decoded, so revoking the URL below does not affect drawImage
	} finally {
		URL.revokeObjectURL(objectUrl);
	}
}

async function renderCover({ url, letterbox }) {
	const img = await fetchCoverImage(url);
	const cropY = letterbox ? img.naturalHeight * 0.125 : 0; // black bars above and below the picture
	const srcH = img.naturalHeight - cropY * 2;
	const side = Math.min(img.naturalWidth, srcH); // centre square crop, like object-fit: cover
	const sx = (img.naturalWidth - side) / 2;
	const sy = cropY + (srcH - side) / 2;
	const size = Math.min(Math.floor(side), COVER_SIZE); // native pixels of the crop, never upscaled
	const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
	const ctx = canvas.getContext("2d");
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
	const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", COVER_QUALITY));
	return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
}

// The real cover as a square JPEG (bytes for the ID3 picture frame). `candidates` is a list of
// { url, letterbox }, largest first (see coverCandidates); the first one that can be read in time wins.
// Null when none can, in which case the caller falls back to the accent colour.
export async function coverJpeg(candidates) {
	for (const candidate of candidates) {
		try {
			const jpeg = await Promise.race([renderCover(candidate), new Promise((resolve) => setTimeout(resolve, COVER_TIMEOUT_MS, null))]);
			if (jpeg) return jpeg;
		} catch (error) {
			// Expected for sizes that do not exist; the next candidate is tried.
			debug("cover", `candidate failed: ${error?.message || error}`);
		}
	}
	return null;
}
