// Niconico: the DMS (domand) stream. Watch data -> access rights for the best audio -> HLS playlist -> AES-128
// encrypted fMP4 AAC pieces, which are decrypted here and then played or decoded like SoundCloud's AAC.

import { t } from "../../i18n/index.js";
import { curlFetch } from "../../net/curl.js";
import { downloadAacStreamed } from "../soundcloud/aac.js";
import { SOUNDCLOUD_MIME, soundcloudCanPlay } from "../soundcloud/stream.js";
import { assertPlaybackEnabled } from "../youtube/audio.js";
import { NICONICO_API, NICONICO_HEADERS, NICONICO_ORIGIN, niconicoCookie, niconicoJson, niconicoShortUrl } from "./api.js";
import { abortError, debug, debugError, throwIfAborted } from "../../util.js";

// ---- Session: watch data and access rights ----

// Returns { contentUrl, headers }: the master playlist, and the headers that its CDN wants (the domand_bid cookie
// that the access rights come with, Origin and Referer).
export async function niconicoOpenSession(id, signal, { maxVideoHeight = 0 } = {}) {
	// The same calls as yt-dlp: watch data as a guest, then the access rights of the streams it names. The
	// actionTrackId is part of the access right key, so the one the server reports has to be used.
	const { data: watch, res: watchRes } = await niconicoJson(`${NICONICO_ORIGIN}/api/watch/v3_guest/${encodeURIComponent(id)}`, {
		query: { actionTrackId: `AAAAAAAAAA_${Date.now()}` },
		// The website's own API answers 406 to the JSON Accept header of nvapi: yt-dlp and niconicojs send the default.
		headers: { accept: "*/*" },
		signal,
	});
	const domand = watch?.media?.domand;
	const trackId = watch?.client?.watchTrackId;
	debug("niconico", `watch ${id}: okReason ${watch?.okReason}, domand ${Boolean(domand)}, accessRightKey ${Boolean(domand?.accessRightKey)}`);
	if (!domand?.accessRightKey || !trackId) throw new Error(t("niconicoRestricted", watch?.okReason || "no stream"));

	// The audio with the highest quality level that is available (the audio-only session is valid).
	const audios = (domand.audios ?? []).filter((audio) => audio?.isAvailable && audio.id);
	const audio = audios.reduce((best, item) => (!best || item.qualityLevel > best.qualityLevel ? item : best), null);
	if (!audio) throw new Error(t("niconicoRestricted", "no audio stream"));
	debug("niconico", `audio ${audio.id}: ${audio.bitRate} bps, ${audio.samplingRate} Hz (of ${audios.map((a) => a.id).join(", ")})`);

	// For the video card: the best video up to the height, or the smallest one when all are larger.
	let outputs = [audio.id];
	if (maxVideoHeight) {
		const videos = (domand.videos ?? []).filter((v) => v?.isAvailable && v.id).sort((a, b) => b.qualityLevel - a.qualityLevel);
		const video = videos.find((v) => v.height <= maxVideoHeight) ?? videos.at(-1);
		if (!video) throw new Error(t("niconicoRestricted", "no video stream"));
		outputs = [video.id, audio.id];
	}

	const { data, res } = await niconicoJson(`${NICONICO_API}/v1/watch/${encodeURIComponent(id)}/access-rights/hls`, {
		method: "POST",
		query: { actionTrackId: trackId },
		body: { outputs: [outputs] },
		headers: { "x-access-right-key": domand.accessRightKey, "x-request-with": NICONICO_ORIGIN },
		signal,
	});
	if (!data?.contentUrl) throw new Error("no contentUrl in the access rights");
	const bid = niconicoCookie(res, "domand_bid") || niconicoCookie(watchRes, "domand_bid");
	debug("niconico", `HLS: ${niconicoShortUrl(data.contentUrl)}, domand_bid ${bid ? "set" : "MISSING"}`);
	const headers = { accept: "*/*", "user-agent": NICONICO_HEADERS["user-agent"], origin: NICONICO_ORIGIN, referer: `${NICONICO_ORIGIN}/` };
	if (bid) headers.cookie = `domand_bid=${bid}`;
	return { contentUrl: data.contentUrl, headers };
}

// ---- HLS ----

function parseAttributes(line) {
	const attributes = {};
	for (const match of line.slice(line.indexOf(":") + 1).matchAll(/([A-Z0-9-]+)=("[^"]*"|[^,]*)/g)) attributes[match[1]] = match[2].replace(/^"|"$/g, "");
	return attributes;
}

// Reads a master or a media playlist. A piece carries the key that was in force where it is listed.
function parsePlaylist(text, baseUrl) {
	const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
	if (lines[0] !== "#EXTM3U") throw new Error("not an HLS playlist");
	const playlist = { audioUri: null, variant: null, codecs: "", init: null, initKey: null, segments: [] };
	let sequence = 0;
	let key = null;
	let expectVariant = false;
	let duration = 0;
	for (const line of lines) {
		if (line.startsWith("#EXT-X-MEDIA-SEQUENCE:")) {
			sequence = Number(line.split(":")[1]) || 0;
		} else if (line.startsWith("#EXTINF:")) {
			duration = parseFloat(line.slice(8)) || 0;
		} else if (line.startsWith("#EXT-X-MEDIA:")) {
			const attributes = parseAttributes(line);
			if (attributes.TYPE === "AUDIO" && attributes.URI) playlist.audioUri ??= new URL(attributes.URI, baseUrl).href;
		} else if (line.startsWith("#EXT-X-STREAM-INF")) {
			expectVariant = true;
			playlist.codecs ||= parseAttributes(line).CODECS ?? "";
		} else if (line.startsWith("#EXT-X-MAP:")) {
			const attributes = parseAttributes(line);
			if (attributes.URI) {
				playlist.init = new URL(attributes.URI, baseUrl).href;
				playlist.initKey = key;
			}
		} else if (line.startsWith("#EXT-X-KEY:")) {
			const attributes = parseAttributes(line);
			if (attributes.METHOD === "NONE") key = null;
			else if (attributes.METHOD === "AES-128" && attributes.URI) key = { uri: new URL(attributes.URI, baseUrl).href, iv: attributes.IV || "" };
			else throw new Error(`unsupported HLS encryption ${attributes.METHOD}`);
		} else if (!line.startsWith("#")) {
			const url = new URL(line, baseUrl).href;
			if (expectVariant) playlist.variant ??= url;
			else playlist.segments.push({ url, key, sequence: sequence + playlist.segments.length, duration });
			expectVariant = false;
		}
	}
	return playlist;
}

// The media playlist of a session (a master playlist is followed to its audio, or to its video).
export async function niconicoReadPlaylist({ contentUrl, headers }, signal, { video = false } = {}) {
	const read = async (url) => {
		const res = await curlFetch(url, { method: "GET", headers, signal });
		if (!res.ok) throw new Error(`Niconico playlist returned HTTP ${res.status}`);
		return parsePlaylist(await res.text(), url);
	};
	let playlist = await read(contentUrl);
	if (!playlist.segments.length) {
		const next = video ? playlist.variant : playlist.audioUri ?? playlist.variant;
		if (!next) throw new Error("empty HLS playlist");
		debug("niconico", `master playlist -> ${niconicoShortUrl(next)}`);
		const { codecs } = playlist;
		playlist = await read(next);
		playlist.codecs = codecs;
	}
	if (!playlist.segments.length) throw new Error("empty HLS playlist");
	if (!playlist.init) throw new Error(`HLS without an init segment is not supported (first piece ${niconicoShortUrl(playlist.segments[0].url)})`);
	return playlist;
}

const hexToBytes = (hex) => Uint8Array.from(hex.replace(/^0x/i, "").padStart(32, "0").match(/../g), (byte) => parseInt(byte, 16));
const sequenceIv = (sequence) => {
	const iv = new Uint8Array(16);
	new DataView(iv.buffer).setUint32(12, sequence);
	return iv;
};
const looksLikeMp4 = (bytes) => bytes.length > 8 && /^(ftyp|styp|moov|moof)$/.test(String.fromCharCode(...bytes.subarray(4, 8)));

// Downloads the pieces of a playlist and decrypts them. Keys are fetched once each.
export function createPartLoader(headers, signal) {
	const keys = new Map(); // key URI -> Promise<CryptoKey>
	const getKey = (key) => {
		let promise = keys.get(key.uri);
		if (!promise) {
			promise = (async () => {
				const res = await curlFetch(key.uri, { method: "GET", headers, signal });
				if (!res.ok) throw new Error(`Niconico key returned HTTP ${res.status}`);
				const raw = new Uint8Array(await res.arrayBuffer());
				if (raw.byteLength !== 16) throw new Error(`unexpected key length ${raw.byteLength}`);
				return crypto.subtle.importKey("raw", raw, "AES-CBC", false, ["decrypt"]);
			})();
			keys.set(key.uri, promise);
			promise.catch(() => keys.delete(key.uri));
		}
		return promise;
	};
	// `part` is { url, key, sequence }; the init segment is only decrypted when it is not an MP4 as it is.
	return async function load(part, isInit = false) {
		const res = await curlFetch(part.url, { method: "GET", headers, signal });
		if (!res.ok) throw new Error(`Niconico media returned HTTP ${res.status}`);
		const bytes = new Uint8Array(await res.arrayBuffer());
		if (!part.key || (isInit && looksLikeMp4(bytes))) return bytes;
		const iv = part.key.iv ? hexToBytes(part.key.iv) : sequenceIv(part.sequence);
		try {
			return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-CBC", iv }, await getKey(part.key), bytes));
		} catch (error) {
			if (error?.name === "OperationError") throw new Error(`could not decrypt ${niconicoShortUrl(part.url)}`);
			throw error;
		}
	};
}

const AAC_MIME = SOUNDCLOUD_MIME.aac;

// The pieces (init segment first) are fetched in order, one ahead, decrypted, and handed on as they come.
async function niconicoDownloadHls(session, { signal, onProgress, onStart, onChunk, out } = {}) {
	const playlist = await niconicoReadPlaylist(session, signal);
	const parts = [{ url: playlist.init, key: playlist.initKey, sequence: 0, isInit: true }, ...playlist.segments];
	debug("niconico", `HLS: ${playlist.segments.length} pieces, encrypted ${Boolean(playlist.segments[0].key)}, init ${niconicoShortUrl(playlist.init)}`);
	if (out) out.hasInit = true;
	const load = createPartLoader(session.headers, signal);
	const began = performance.now();
	const blobParts = [];
	let total = 0;
	let started = false;
	let pending = load(parts[0], true);
	pending.catch(() => {}); // awaited below, but not when the signal is already aborted at the first check
	for (let i = 0; i < parts.length; i++) {
		throwIfAborted(signal);
		const current = pending;
		pending = i + 1 < parts.length ? load(parts[i + 1]) : null;
		pending?.catch(() => {});
		const bytes = await current;
		total += bytes.byteLength;
		if (i < 2) debug("niconico", `HLS: piece ${i}/${parts.length - 1}, ${bytes.byteLength} bytes, first bytes ${Array.from(bytes.subarray(0, 12), (b) => b.toString(16).padStart(2, "0")).join(" ")}`);
		if (!started) {
			started = true;
			onStart?.(AAC_MIME);
		}
		blobParts.push(bytes);
		onChunk?.(bytes);
		onProgress?.((i + 1) / parts.length);
	}
	debug("niconico", `HLS: done, ${total} bytes in ${Math.round(performance.now() - began)} ms`);
	return new Blob(blobParts, { type: AAC_MIME });
}

export async function niconicoFetchAudio(track, { signal, onProgress, onStart, onChunk } = {}) {
	assertPlaybackEnabled();
	let started = false;
	try {
		const session = await niconicoOpenSession(track.id, signal);
		// The Chromium inside Spotify has no AAC decoder: then the AAC is decoded here (see downloadAacStreamed).
		const decode = !soundcloudCanPlay(AAC_MIME);
		debug("niconico", `this player can play AAC: ${!decode}`);
		const hooks = {
			signal,
			onProgress,
			onChunk,
			onStart: (mime) => {
				started = true;
				debug("niconico", `handing audio to the player as ${mime}`);
				onStart?.(mime);
			},
		};
		const blob = decode ? await downloadAacStreamed((options) => niconicoDownloadHls(session, options), hooks) : await niconicoDownloadHls(session, hooks);
		return { blob, mime: blob.type };
	} catch (error) {
		if (signal?.aborted || error?.name === "AbortError") throw abortError();
		debugError("niconico", `failed${started ? " after the audio had started" : ""}:`, error);
		// A refusal of the watch API names its reason (PPV_VIDEO, DOMESTIC_VIDEO...).
		if (error?.reasonCode) throw new Error(t("niconicoRestricted", error.reasonCode));
		throw error;
	}
}
