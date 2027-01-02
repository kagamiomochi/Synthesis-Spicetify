// Video streams for the video card. A provider's openVideo(track, signal) resolves with null (no video to show)
// or { mime, download(onChunk, position) }, where mime is null when the player cannot decode any of the offered streams.

import { config } from "../config.js";
import { trackTransfer } from "../net/curl.js";
import { createPartLoader, niconicoOpenSession, niconicoReadPlaylist } from "../providers/niconico/stream.js";
import { assertPlaybackEnabled, CLIENT_DEFS, downloadFormat, requestPlayer, resolveFormatUrl } from "../providers/youtube/audio.js";
import { debug, throwIfAborted } from "../util.js";
import { createTranscoder, nextSegment, TRANSCODE_MIME } from "./transcode.js";

export const MAX_HEIGHT = 480; // the panel is narrow, and a low resolution keeps the memory use small

export const canDecode = (mime) => Boolean(globalThis.MediaSource?.isTypeSupported(mime));

// The best playable stream up to MAX_HEIGHT; VP9 wins over other codecs of the same height.
export function pickVideoFormat(formats, supported = canDecode) {
	const score = (f) => f.height * 1e10 + (f.mimeType.includes("vp9") ? 1e9 : 0) + (f.bitrate || 0);
	return (formats ?? [])
		.filter((f) => f.mimeType?.startsWith("video/") && f.height <= MAX_HEIGHT && (f.url || f.signatureCipher || f.cipher) && supported(f.mimeType))
		.sort((a, b) => score(b) - score(a))[0] ?? null;
}

export async function youtubeOpenVideo(track, signal) {
	assertPlaybackEnabled();
	let lastError = null;
	for (const client of config.clients) {
		throwIfAborted(signal);
		try {
			const data = await requestPlayer(track.id, client, signal);
			// An "art track" is only the cover as a still picture: there is nothing worth showing.
			if (data.videoDetails?.musicVideoType === "MUSIC_VIDEO_TYPE_ATV") return null;
			const format = pickVideoFormat(data.streamingData?.adaptiveFormats);
			if (!format) return { mime: null };
			const url = await resolveFormatUrl(format);
			if (!url) throw new Error("could not build a stream URL");
			return {
				mime: format.mimeType,
				download: (onChunk) =>
					trackTransfer(() => downloadFormat(url, Number(format.contentLength) || 0, format.mimeType, { signal, onChunk, userAgent: CLIENT_DEFS[client].client.userAgent })),
			};
		} catch (error) {
			if (signal?.aborted) throw error;
			lastError = error;
		}
	}
	throw lastError ?? new Error("no client available");
}

// Converts the segments to VP8 one at a time, following the playback position.
async function downloadTranscoded(playlist, load, signal, onChunk, position) {
	const transcoder = createTranscoder(signal);
	const began = performance.now();
	// The position is read only after the core has loaded, so that the first segment is not already over.
	const [init] = await Promise.all([load({ url: playlist.init, key: playlist.initKey, sequence: 0 }, true), transcoder.ready()]);
	debug("video", `transcoder ready in ${Math.round(performance.now() - began)} ms`);
	const done = new Set();
	for (let i; (i = nextSegment(playlist.segments, done, position())) >= 0; done.add(i)) {
		throwIfAborted(signal);
		const segment = await load(playlist.segments[i]);
		const input = new Uint8Array(init.length + segment.length);
		input.set(init);
		input.set(segment, init.length);
		const started = performance.now();
		const out = await transcoder.run(input);
		debug("video", `segment ${i} (${playlist.segments[i].duration}s) converted in ${Math.round(performance.now() - started)} ms`);
		onChunk(out);
	}
}

export async function niconicoOpenVideo(track, signal) {
	assertPlaybackEnabled();
	const session = await niconicoOpenSession(track.id, signal, { maxVideoHeight: MAX_HEIGHT });
	const playlist = await niconicoReadPlaylist(session, signal, { video: true });
	const codec = playlist.codecs?.split(",").map((c) => c.trim()).find((c) => /^(avc1|av01|hvc1|vp09)/.test(c)) ?? "avc1.64001f";
	const mime = `video/mp4; codecs="${codec}"`;
	// The Chromium inside Spotify usually has no H.264 decoder: then it is converted here, if the user opted in.
	const transcode = !canDecode(mime);
	if (transcode && !(config.videoTranscode && canDecode(TRANSCODE_MIME))) return { mime: null };
	return {
		mime: transcode ? TRANSCODE_MIME : mime,
		async download(onChunk, position = () => 0) {
			const load = createPartLoader(session.headers, signal);
			if (transcode) return downloadTranscoded(playlist, load, signal, onChunk, position);
			onChunk(await load({ url: playlist.init, key: playlist.initKey, sequence: 0 }, true));
			for (const segment of playlist.segments) {
				throwIfAborted(signal);
				onChunk(await load(segment));
			}
		},
	};
}
