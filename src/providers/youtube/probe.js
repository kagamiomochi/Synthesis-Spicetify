// YouTube Music: a quick check whether audio can be downloaded over the public Wisp.

import { config } from "../../config.js";
import { curlFetch } from "../../net/curl.js";
import { debug, throwIfAborted, withTimeout } from "../../util.js";
import { CLIENT_DEFS, pickAudioFormat, requestPlayer, resolveFormatUrl } from "./audio.js";
import { youtubeSearch } from "./search.js";

const PROBE_TIMEOUT_MS = 30000;

async function probe(signal) {
	const [track] = await youtubeSearch("daft punk one more time", 1);
	if (!track) return false;
	for (const client of config.clients) {
		throwIfAborted(signal);
		try {
			const data = await requestPlayer(track.id, client, signal);
			const format = pickAudioFormat(data.streamingData);
			const url = format && (await resolveFormatUrl(format));
			if (!url) continue;
			// The same ranged request the player makes: the first 64 KiB are enough to know that googlevideo lets us in.
			const res = await curlFetch(`${url}&range=0-65535`, {
				headers: {
					origin: "https://www.youtube.com",
					referer: "https://www.youtube.com",
					"user-agent": CLIENT_DEFS[client].client.userAgent,
				},
				signal,
			});
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			await res.arrayBuffer();
			return true;
		} catch (error) {
			if (signal?.aborted) throw error;
			debug("probe", `${client} failed over the public Wisp:`, error?.message || error);
		}
	}
	return false;
}

// Resolves with true when a player response and the first bytes of the audio came through the public Wisp, false
// when they did not (YouTube usually rejects the shared servers). Only meaningful while "Enable playback" is off:
// then every request goes out through the public Wisp. Never rejects except when `signal` is aborted.
export async function probePublicPlayback(signal) {
	if (config.playbackEnabled) return false;
	// The timeout has to stop the requests as well, not only stop waiting for them.
	const inner = new AbortController();
	const forward = () => inner.abort();
	signal?.addEventListener("abort", forward, { once: true });
	try {
		return await withTimeout(probe(inner.signal), PROBE_TIMEOUT_MS, "public Wisp playback check");
	} catch (error) {
		if (signal?.aborted) throw error;
		debug("probe", "public Wisp playback check failed:", error?.message || error);
		return false;
	} finally {
		signal?.removeEventListener("abort", forward);
		inner.abort();
	}
}
