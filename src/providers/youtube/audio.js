// YouTube Music: the player request (InnerTube clients) and the audio download.

import { config } from "../../config.js";
import { acceptLanguage, requestLanguage, t } from "../../i18n/index.js";
import { activeTransfers, cookieJar, curlFetch, forgetPlayerUserAgent, isLocalWisp, resetCurl } from "../../net/curl.js";
import { getInnertube, innertubes } from "./client.js";
import { abortError, throwIfAborted } from "../../util.js";
import { logInfo, logWarn } from "../../log.js";

export class MediaForbiddenError extends Error {
	constructor() {
		super("googlevideo returned HTTP 403");
		this.name = "MediaForbiddenError";
	}
}

// ---- Audio download through libcurl (ranged requests, like YouTube's own player) ----
export async function downloadFormat(url, total, mime, { signal, onProgress, onStart, onChunk, userAgent } = {}) {
	const CHUNK = 10 * 1024 * 1024;
	const cpn = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[n % 64]).join("");
	const parts = [];
	let received = 0;
	let started = false;

	while (!total || received < total) {
		throwIfAborted(signal);
		const end = (total ? Math.min(received + CHUNK, total) : received + CHUNK) - 1;
		const res = await curlFetch(`${url}&cpn=${cpn}&range=${received}-${end}`, {
			method: "GET",
			headers: { accept: "*/*", origin: "https://www.youtube.com", referer: "https://www.youtube.com", ...(userAgent ? { "user-agent": userAgent } : {}) },
			signal,
		});
		if (res.status === 403) {
			res.body?.cancel().catch(() => {});
			throw new MediaForbiddenError();
		}
		if (!res.ok) throw new Error(`googlevideo returned HTTP ${res.status}`);
		if (!started) {
			started = true;
			onStart?.();
		}

		const reader = res.body.getReader();
		let chunkBytes = 0;
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			parts.push(value);
			onChunk?.(value);
			chunkBytes += value.byteLength;
			received += value.byteLength;
			if (total) onProgress?.(Math.min(received / total, 1));
		}
		if (!chunkBytes || (!total && chunkBytes < CHUNK)) break;
	}
	throwIfAborted(signal);
	if (total && received < total * 0.98) throw new Error("incomplete download");
	return new Blob(parts, { type: mime });
}

// ---- InnerTube clients (copied from yt-dlp's definitions, 2026-11) ----
// These two currently return playable audio without a PO token. If YouTube starts rejecting them,
// compare with INNERTUBE_CLIENTS in yt-dlp (yt_dlp/extractor/youtube/_base.py) and update the versions.
export const CLIENT_DEFS = {
	visionos: {
		id: 101,
		needsPlayer: false,
		client: {
			clientName: "VISIONOS",
			clientVersion: "1.02",
			deviceMake: "Apple",
			deviceModel: "RealityDevice17,1",
			userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
			osName: "visionOS",
			osVersion: "26.5.23O471",
		},
	},
	tv_samsung: {
		id: 7,
		needsPlayer: true,
		client: {
			clientName: "TVHTML5",
			clientVersion: "5.20260707",
			deviceMake: "Samsung",
			deviceModel: "UKS9800",
			userAgent: "Mozilla/5.0 (SMART-TV; Linux; Tizen 2.4.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/2.4.0 TV Safari/538.1",
			osName: "Tizen",
			osVersion: "2.4.0",
		},
	},
};

// yt-dlp downloads the watch page first, which also hands out the session cookies. Its visitor data belongs to those
// cookies (youtubei.js' own session is a different visitor), so it is what the player request should carry.
// Resolves to "" when the page cannot be read or has none.
let warmUpPromise = null;
function warmUpSession() {
	warmUpPromise ??= curlFetch("https://www.youtube.com/", {
		headers: { accept: "text/html,application/xhtml+xml,*/*;q=0.8", "accept-language": acceptLanguage },
	})
		.then(async (res) => parseVisitorData(await res.text()))
		.catch((error) => {
			logWarn("session warm-up failed", error);
			return "";
		});
	return warmUpPromise;
}

// The VISITOR_DATA entry of the page's ytcfg, a JSON string literal (it may contain escapes).
export function parseVisitorData(html) {
	const literal = /"VISITOR_DATA"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(html)?.[1];
	try {
		return literal ? JSON.parse(literal) : "";
	} catch {
		return "";
	}
}

// For the connection test: whether the player requests can use the visitor data of the page.
export const hasPageVisitorData = async () => Boolean(await warmUpSession());

// Builds the /player request the same way yt-dlp does (no web-only fields mixed into app clients).
export async function requestPlayer(videoId, clientKey, signal) {
	const def = CLIENT_DEFS[clientKey];
	if (!def) throw new Error(`unknown client "${clientKey}" (use ${Object.keys(CLIENT_DEFS).join(" / ")})`);

	const yt = await getInnertube(false);
	const visitorData = (await warmUpSession()) || yt.session.context.client.visitorData;

	const contentPlaybackContext = { html5Preference: "HTML5_PREF_WANTS" };
	if (def.needsPlayer) {
		const ytWithPlayer = await getInnertube(true);
		const sts = ytWithPlayer.session.player?.signature_timestamp;
		if (sts) contentPlaybackContext.signatureTimestamp = sts;
	}

	const res = await curlFetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
		method: "POST",
		headers: {
			accept: "*/*",
			"accept-language": acceptLanguage,
			"content-type": "application/json",
			origin: "https://www.youtube.com",
			"user-agent": def.client.userAgent,
			"x-youtube-client-name": String(def.id),
			"x-youtube-client-version": def.client.clientVersion,
			"x-goog-visitor-id": visitorData,
		},
		body: JSON.stringify({
			context: { client: { ...def.client, hl: requestLanguage, timeZone: "UTC", utcOffsetMinutes: 0, visitorData } },
			videoId,
			playbackContext: { contentPlaybackContext },
			contentCheckOk: true,
			racyCheckOk: true,
		}),
		signal,
	});
	if (!res.ok) throw new Error(`player request failed: HTTP ${res.status}`);

	const data = await res.json();
	const status = data.playabilityStatus?.status;
	if (status !== "OK") {
		const reason = data.playabilityStatus?.reason;
		throw new Error(reason ? `${status}: ${reason}` : String(status));
	}
	return data;
}

// Spotify's Chromium may lack some decoders (AAC on Linux), so skip what it cannot play.
// Without MediaSource there is nothing to ask, so every format is kept.
const isPlayable = (mime) => globalThis.MediaSource?.isTypeSupported(mime) ?? true;

// Prefers Opus (WebM), which Chromium plays reliably, then the best AAC (MP4).
export function pickAudioFormat(streamingData) {
	const candidates = (streamingData?.adaptiveFormats ?? []).filter(
		(f) =>
			f.mimeType?.startsWith("audio/") &&
			isPlayable(f.mimeType) &&
			(f.url || f.signatureCipher || f.cipher) &&
			f.audioTrack?.audioIsDefault !== false
	);
	const score = (f) => (f.mimeType.includes("opus") ? 1e9 : 0) + (f.bitrate || 0);
	return candidates.sort((a, b) => score(b) - score(a))[0] ?? null;
}

// Plain URLs are used as they are; ciphered ones / "n" params need the JS player.
export async function resolveFormatUrl(format) {
	const needsDecipher = Boolean(format.signatureCipher || format.cipher) || /[?&]n=/.test(format.url || "");
	if (!needsDecipher) return format.url;
	const yt = await getInnertube(true);
	return yt.session.player.decipher(format.url, format.signatureCipher, format.cipher);
}

// Every download needs "Enable playback" (switching it on already tried the public Wisp, see probePublicPlayback).
export function assertPlaybackEnabled() {
	if (!config.playbackEnabled) throw new Error(t("playbackDisabled"));
}

// What helps to tell the causes of a 403 apart, without the signed URL or the IP address itself.
function describeStreamUrl(url) {
	const params = new URL(url).searchParams;
	const ip = params.get("ip");
	return `c=${params.get("c") ?? "?"}, ip=${ip ? (ip.includes(":") ? "IPv6" : "IPv4") : "?"}`;
}

// What is done before each retry after a 403, mildest first. `delay` is in ms (tests shorten it).
export const RETRY_STEPS = [
	// A fresh /player call gives a newly signed URL.
	{ name: "new URL", delay: 2500, prepare: () => {} },
	// New visitor data, cookies and youtubei.js sessions.
	{ name: "new YouTube session", delay: 1000, prepare: () => youtubeReset() },
	// A new libcurl session as well. Skipped while something else is downloading, which it would cut off.
	{
		name: "new connection",
		delay: 1000,
		skip: () => activeTransfers() > 1, // 1 = the job that is retrying
		prepare: () => {
			resetCurl();
			youtubeReset();
		},
	},
];

function wait(ms, signal) {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) return reject(abortError());
		const onAbort = () => {
			clearTimeout(timer);
			reject(abortError());
		};
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", onAbort);
			resolve();
		}, ms);
		signal?.addEventListener("abort", onAbort, { once: true });
	});
}

// One pass over the configured clients.
async function fetchFromClients(track, { signal, onProgress, onStart, onChunk }) {
	const errors = [];
	let forbidden = false;
	let started = false;

	for (const client of config.clients) {
		throwIfAborted(signal);
		let url = "";
		let issuedAt = 0;
		try {
			const data = await requestPlayer(track.id, client, signal);
			issuedAt = performance.now();
			const format = pickAudioFormat(data.streamingData);
			if (!format) throw new Error("no audio format in the response");

			url = await resolveFormatUrl(format);
			if (!url) throw new Error("could not build a stream URL");
			const blob = await downloadFormat(url, Number(format.contentLength) || 0, format.mimeType, {
				signal,
				onProgress,
				onChunk,
				onStart: () => {
					started = true;
					onStart?.(format.mimeType);
				},
				userAgent: CLIENT_DEFS[client].client.userAgent,
			});
			return { result: { blob, mime: format.mimeType } };
		} catch (error) {
			// libcurl.js rejects aborted requests with a DOMException named "Error" (or errors the body
			// stream with a plain string), so check the signal instead of relying on error.name.
			if (signal?.aborted || error?.name === "AbortError") throw abortError();
			// Chunks already handed to the player cannot be taken back, so a failure mid-stream is final.
			if (started) throw error;
			if (error instanceof MediaForbiddenError) {
				forbidden = true;
				logWarn(`${client}: HTTP 403 ${Math.round(performance.now() - issuedAt)} ms after /player (${describeStreamUrl(url)})`);
			}
			errors.push(`${client}: ${error?.message || error}`);
		}
	}
	return { errors, forbidden };
}

export async function youtubeFetchAudio(track, { signal, onProgress, onStart, onChunk } = {}) {
	assertPlaybackEnabled();
	const hooks = { signal, onProgress, onStart, onChunk };
	let pass = await fetchFromClients(track, hooks);

	for (const step of RETRY_STEPS) {
		if (pass.result || !pass.forbidden) break;
		await wait(step.delay, signal);
		if (step.skip?.()) {
			logInfo(`403 retry "${step.name}" skipped: other downloads are running`);
			continue;
		}
		logInfo(`403 retry: ${step.name}`);
		step.prepare();
		pass = await fetchFromClients(track, hooks);
		if (pass.result) logInfo(`403 retry "${step.name}" succeeded`);
	}
	if (pass.result) return pass.result;

	const joined = pass.errors.join(" | ") || "no client available";
	if (/not a bot/i.test(joined) && !isLocalWisp()) throw new Error(`${joined} (${t("botHint")})`);
	throw new Error(joined);
}

// The YouTube side of resetNetwork(): its sessions, warm-up and cookies belong to the old connection.
export function youtubeReset() {
	innertubes.plain = null;
	innertubes.player = null;
	warmUpPromise = null;
	forgetPlayerUserAgent();
	cookieJar.clear();
}