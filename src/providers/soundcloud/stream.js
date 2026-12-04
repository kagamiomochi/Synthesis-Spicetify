// SoundCloud: choosing a transcoding and downloading it (progressive files and HLS).

import { t } from "../../i18n/index.js";
import { curlFetch } from "../../net/curl.js";
import { soundcloudDownloadAacStreamed } from "./aac.js";
import { SOUNDCLOUD_API, SOUNDCLOUD_HEADERS, soundcloudCall, soundcloudHead, soundcloudShortUrl } from "./api.js";
import { claimPlayback, confirmTrial } from "../youtube/audio.js";
import { abortError, debug, debugError, throwIfAborted } from "../../util.js";

// ---- Audio ----

// The downloadable full-length transcodings of a track, best first. Progressive MP3 is a plain file, HLS MP3
// is a list of MP3 pieces that simply follow each other, Opus is Ogg Opus (played from the finished download,
// MSE has no Ogg), HLS AAC is a fragmented MP4. Previews and DRM / encrypted HLS are left out.
export function soundcloudCandidates(info) {
	// AAC comes last: the Chromium inside Spotify has no AAC decoder (see soundcloudCanPlay).
	const rank = { "progressive:mp3": 0, "hls:mp3": 1, "progressive:opus": 2, "hls:opus": 3, "hls:aac": 4 };
	const candidates = [];
	for (const transcoding of info?.media?.transcodings ?? []) {
		if (!transcoding?.url || !transcoding.preset) continue;
		if (transcoding.snipped || transcoding.url.includes("/preview/")) continue;
		const protocol = transcoding.format?.protocol || "progressive";
		const codec = transcoding.preset.split("_")[0];
		const order = rank[`${protocol}:${codec}`];
		if (order === undefined) continue;
		candidates.push({ url: transcoding.url, protocol, codec, order });
	}
	return candidates.sort((a, b) => a.order - b.order);
}

export const SOUNDCLOUD_MIME = { mp3: "audio/mpeg", opus: 'audio/ogg; codecs="opus"', aac: 'audio/mp4; codecs="mp4a.40.2"' };

// Whether the <audio> of this Spotify build can decode the format. The Chromium inside Spotify can play MP3 and
// Opus but has no AAC ("FFmpegDemuxer: no supported streams"), and SoundCloud often offers AAC only.
export function soundcloudCanPlay(mime) {
	try {
		return document.createElement("audio").canPlayType(mime) !== "";
	} catch {
		return false;
	}
}

export const soundcloudLabel = (candidate) => `${candidate.protocol}_${candidate.codec}`;
export const soundcloudNeedsDecoding = (candidate) => candidate.protocol === "hls" && candidate.codec === "aac" && !soundcloudCanPlay(SOUNDCLOUD_MIME.aac);

// Reads an HLS playlist. A master playlist yields `variant` (the media playlist to read instead).
function parseHlsPlaylist(text, baseUrl) {
	const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
	if (lines[0] !== "#EXTM3U") throw new Error("not an HLS playlist");
	const parsed = { variant: null, init: null, segments: [], encrypted: false };
	let expectVariant = false;
	for (const line of lines) {
		if (line.startsWith("#EXT-X-STREAM-INF")) {
			expectVariant = true;
		} else if (line.startsWith("#EXT-X-MAP:")) {
			const uri = /URI="([^"]+)"/.exec(line);
			if (uri) parsed.init = new URL(uri[1], baseUrl).href;
		} else if (line.startsWith("#EXT-X-KEY:")) {
			if (!/METHOD=NONE/.test(line)) parsed.encrypted = true;
		} else if (!line.startsWith("#")) {
			const url = new URL(line, baseUrl).href;
			if (expectVariant) parsed.variant ??= url;
			else parsed.segments.push(url);
			expectVariant = false;
		}
	}
	return parsed;
}

export const soundcloudMediaHeaders = { ...SOUNDCLOUD_HEADERS, accept: "*/*" };

// Reads an HLS playlist; a master playlist is followed to the media playlist it names.
export async function readHlsPlaylist(url, signal) {
	const read = async (playlistUrl) => {
		const res = await curlFetch(playlistUrl, { method: "GET", headers: soundcloudMediaHeaders, signal });
		if (!res.ok) throw new Error(`SoundCloud playlist returned HTTP ${res.status}`);
		return parseHlsPlaylist(await res.text(), playlistUrl);
	};
	const playlist = await read(url);
	return playlist.variant ? read(playlist.variant) : playlist;
}

// A progressive file: one request, streamed.
async function soundcloudDownloadFile(url, codec, { signal, onProgress, onStart, onChunk } = {}) {
	const mime = SOUNDCLOUD_MIME[codec] || "audio/mpeg";
	const res = await curlFetch(url, { method: "GET", headers: soundcloudMediaHeaders, signal });
	if (!res.ok) throw new Error(`SoundCloud media returned HTTP ${res.status}`);
	const total = Number(res.headers?.get?.("content-length")) || 0;
	debug("soundcloud", `file: ${soundcloudShortUrl(url)}, content-length ${total || "unknown"}, mime ${mime}`);
	onStart?.(mime);
	const parts = [];
	let received = 0;
	const reader = res.body.getReader();
	for (;;) {
		throwIfAborted(signal);
		const { done, value } = await reader.read();
		if (done) break;
		if (!parts.length) debug("soundcloud", `file: first bytes ${soundcloudHead(value)}`);
		parts.push(value);
		onChunk?.(value);
		received += value.byteLength;
		if (total) onProgress?.(Math.min(received / total, 1));
	}
	throwIfAborted(signal);
	debug("soundcloud", `file: received ${received} bytes`);
	if (!received || (total && received < total * 0.98)) throw new Error("incomplete download");
	return new Blob(parts, { type: mime });
}

// HLS: the pieces (and the init segment of an fMP4) are fetched in order, one ahead, and handed on as they come.
export async function soundcloudDownloadHls(url, codec, { signal, onProgress, onStart, onChunk, out } = {}) {
	const playlist = await readHlsPlaylist(url, signal);
	if (playlist.encrypted) throw new Error("encrypted HLS is not supported");
	if (!playlist.segments.length) throw new Error("empty HLS playlist");

	const mime = codec === "aac" && !playlist.init ? "audio/aac" : SOUNDCLOUD_MIME[codec] || "audio/mpeg";
	const urls = playlist.init ? [playlist.init, ...playlist.segments] : playlist.segments;
	debug("soundcloud", `HLS: ${playlist.segments.length} pieces, init ${playlist.init ? soundcloudShortUrl(playlist.init) : "none"}, mime ${mime}`);
	if (out) out.hasInit = Boolean(playlist.init); // out.pieces gets the downloaded pieces (init first)
	const began = performance.now();
	let total = 0;
	const fetchPart = async (partUrl) => {
		const res = await curlFetch(partUrl, { method: "GET", headers: soundcloudMediaHeaders, signal });
		if (!res.ok) throw new Error(`SoundCloud media returned HTTP ${res.status}`);
		return new Uint8Array(await res.arrayBuffer());
	};

	const parts = [];
	let started = false;
	let pending = fetchPart(urls[0]);
	pending.catch(() => {}); // it is awaited below, but not when the signal is already aborted at the first check
	for (let i = 0; i < urls.length; i++) {
		throwIfAborted(signal);
		const current = pending;
		pending = i + 1 < urls.length ? fetchPart(urls[i + 1]) : null;
		pending?.catch(() => {}); // not awaited when this loop ends early; its error is not unhandled
		const bytes = await current;
		total += bytes.byteLength;
		// The first bytes tell the container: "00 00 00 xx 66 74 79 70" (ftyp) is MP4, "ff f1" / "ff f9" is ADTS AAC.
		if (i < 3 || (i + 1) % 10 === 0 || i === urls.length - 1) {
			// For Ogg Opus: does a piece start its own stream (OpusHead)? Then the pieces are chained streams.
			const opusHead = codec === "opus" ? `, OpusHead ${new TextDecoder("latin1").decode(bytes.subarray(0, 128)).includes("OpusHead")}` : "";
			debug("soundcloud", `HLS: piece ${i + 1}/${urls.length}, ${bytes.byteLength} bytes, first bytes ${soundcloudHead(bytes)}${opusHead}`);
		}
		if (!started) {
			started = true;
			onStart?.(mime);
		}
		parts.push(bytes);
		out?.pieces?.push(bytes);
		onChunk?.(bytes);
		onProgress?.((i + 1) / urls.length);
	}
	debug("soundcloud", `HLS: done, ${total} bytes in ${Math.round(performance.now() - began)} ms`);
	return new Blob(parts, { type: mime });
}

export async function soundcloudFetchAudio(track, { signal, onProgress, onStart, onChunk } = {}) {
	const trial = claimPlayback(track);
	const info = await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${encodeURIComponent(track.id)}`, {}, signal);
	const offered = soundcloudCandidates(info);
	// AAC is always usable: when the player cannot decode it, it is decoded here.
	const candidates = offered.filter((candidate) => candidate.codec === "aac" || soundcloudCanPlay(SOUNDCLOUD_MIME[candidate.codec]));
	debug("soundcloud", `track ${track.id}: policy ${info.policy}, access ${info.access}, streamable ${info.streamable}, duration ${info.duration} / full ${info.full_duration}`);
	debug("soundcloud", `transcodings: ${(info.media?.transcodings ?? []).map((x) => `${x.format?.protocol}/${x.preset}${x.snipped ? " (snipped)" : ""}`).join(", ")}`);
	debug("soundcloud", `this player can play: ${Object.entries(SOUNDCLOUD_MIME).map(([codec, mime]) => `${codec}=${soundcloudCanPlay(mime)}`).join(", ")}`);
	debug("soundcloud", `offered, best first: ${offered.map(soundcloudLabel).join(", ") || "(none)"}; playable here: ${candidates.map((c) => soundcloudLabel(c) + (soundcloudNeedsDecoding(c) ? " (decoded here)" : "")).join(", ") || "(none)"}`);
	if (!offered.length) throw new Error(t("soundcloudRestricted"));
	if (!candidates.length) throw new Error(t("soundcloudNoFormat", offered.map(soundcloudLabel).join(", ")));
	const query = info.track_authorization ? { track_authorization: info.track_authorization } : {};
	const errors = [];
	let started = false;

	for (const candidate of candidates) {
		throwIfAborted(signal);
		const label = soundcloudLabel(candidate);
		try {
			debug("soundcloud", `trying ${label}`);
			const data = await soundcloudCall(candidate.url, query, signal);
			if (!data?.url) throw new Error("no stream URL in the response");
			debug("soundcloud", `${label}: stream URL ${soundcloudShortUrl(data.url)}`);
			const download = soundcloudNeedsDecoding(candidate) ? soundcloudDownloadAacStreamed : candidate.protocol === "hls" ? soundcloudDownloadHls : soundcloudDownloadFile;
			const blob = await download(data.url, candidate.codec, {
				signal,
				onProgress,
				onChunk,
				onStart: (mime) => {
					started = true;
					confirmTrial(trial);
					debug("soundcloud", `${label}: handing audio to the player as ${mime}`);
					onStart?.(mime);
				},
			});
			debug("soundcloud", `${label}: download finished, ${blob.size} bytes`);
			return { blob, mime: blob.type };
		} catch (error) {
			if (signal?.aborted || error?.name === "AbortError") throw abortError();
			debugError("soundcloud", `${label} failed${started ? " after the audio had started" : ""}:`, error);
			// Chunks already handed to the player cannot be taken back, so a failure mid-stream is final.
			if (started) throw error;
			errors.push(`${label}: ${error?.message || error}`);
		}
	}
	throw new Error(errors.join(" | "));
}