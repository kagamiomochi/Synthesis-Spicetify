// YouTube Music: steps of the connection test.

import { config } from "../../config.js";
import { t } from "../../i18n/index.js";
import { cookieJar, curlFetch, isLocalWisp } from "../../net/curl.js";
import { CLIENT_DEFS, pickAudioFormat, requestPlayer, resolveFormatUrl, hasPageVisitorData } from "./audio.js";
import { getInnertube } from "./client.js";
import { youtubeSearch } from "./search.js";

// The YouTube steps of the connection test: session and search, every client's player response, a download.
export async function youtubeDiagnose(log, step) {
	let tracks = [];
	if (!(await step("youtubei.js session + YouTube Music search", async () => {
		tracks = await youtubeSearch("daft punk one more time", 3);
		if (!tracks.length) throw new Error("0 results");
		return `${tracks.length} results`;
	}))) {
		// Show the locale-dependent values that went into the request, to make HTTP 400 easier to trace.
		try {
			const client = (await getInnertube()).session.context.client;
			log(`Session context: gl=${client.gl}, hl=${client.hl}, timeZone=${client.timeZone}, navigator.language=${navigator.language}`);
		} catch (error) {
			log(`Session context unavailable: ${error?.message || error}`);
		}
		return;
	}

	if (!config.playbackEnabled) {
		log("Playback is disabled, so the player steps are skipped.");
		return;
	}

	const working = [];
	for (const client of config.clients) {
		await step(`player response with ${client}`, async () => {
			const data = await requestPlayer(tracks[0].id, client);
			const fmt = pickAudioFormat(data.streamingData);
			if (!fmt) throw new Error("no audio format in the response");
			const ciphered = Boolean(fmt.signatureCipher || fmt.cipher || /[?&]n=/.test(fmt.url || ""));
			const url = await resolveFormatUrl(fmt);
			working.push({ url, client, fmt });
			return `${fmt.mimeType}, ${Math.round((Number(fmt.contentLength) || 0) / 1024)} KiB${ciphered ? ", deciphered with JS player" : ""}`;
		});
	}
	log(`Visitor data: ${(await hasPageVisitorData()) ? "from the YouTube page" : "from youtubei.js (none found in the page)"}`);
	log(`Session cookies: ${[...cookieJar.keys()].join(", ") || "(none)"}`);
	if (!working.length) {
		log("Hint: every client failed. Check the messages above (eval/CSP errors, HTTP status, or LOGIN_REQUIRED).");
		if (!isLocalWisp()) log(`Hint: ${t("botHint")}`);
		return;
	}
	const info = working[0];
	log(`Using ${info.client} for the download test.`);

	await step("audio fetch via libcurl (first 64 KiB)", async () => {
		const res = await curlFetch(`${info.url}&range=0-65535`, {
			headers: {
				origin: "https://www.youtube.com",
				referer: "https://www.youtube.com",
				"user-agent": CLIENT_DEFS[info.client].client.userAgent,
			},
		});
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const buf = await res.arrayBuffer();
		return `${buf.byteLength} bytes`;
	});
}