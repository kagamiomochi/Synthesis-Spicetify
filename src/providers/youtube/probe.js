// YouTube Music: a quick check whether audio can be downloaded over the public Wisp.

import { config } from "../../config.js";
import { debug, throwIfAborted, withTimeout } from "../../util.js";
import { CLIENT_DEFS, downloadFormat, pickAudioFormat, requestPlayer, resolveFormatUrl } from "./audio.js";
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
			// Download the whole song exactly as playback does: googlevideo may serve the first bytes and still
			// reject a larger or later range.
			await downloadFormat(url, Number(format.contentLength) || 0, format.mimeType, {
				signal,
				userAgent: CLIENT_DEFS[client].client.userAgent,
			});
			return true;
		} catch (error) {
			if (signal?.aborted) throw error;
			debug("probe", `${client} failed over the public Wisp:`, error?.message || error);
		}
	}
	return false;
}

// Resolves with true when a player response and a whole song came through the public Wisp, false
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
