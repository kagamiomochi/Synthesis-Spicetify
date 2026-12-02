// SoundCloud: steps of the connection test.

import { config } from "../../config.js";
import { curlFetch } from "../../net/curl.js";
import { soundcloudDecodeAac } from "./aac.js";
import { SOUNDCLOUD_API, soundcloudCall } from "./api.js";
import { soundcloudSearch } from "./search.js";
import { SOUNDCLOUD_MIME, parseHlsPlaylist, soundcloudCanPlay, soundcloudCandidates, soundcloudLabel, soundcloudMediaHeaders, soundcloudNeedsDecoding } from "./stream.js";

// The SoundCloud steps of the connection test: client_id + search, then the first bytes of a stream.
export async function soundcloudDiagnose(log, step) {
	let tracks = [];
	if (!(await step("SoundCloud client_id + search", async () => {
		tracks = await soundcloudSearch("daft punk one more time", 3);
		if (!tracks.length) throw new Error("0 results");
		return `${tracks.length} results`;
	}))) return;

	if (!config.playbackEnabled) {
		log("Playback is disabled, so the SoundCloud stream steps are skipped.");
		return;
	}
	let sample = null; // init segment and first piece of an AAC track that this player cannot decode itself
	const streamOk = await step("SoundCloud stream (first bytes)", async () => {
		const info = await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${tracks[0].id}`);
		const offered = soundcloudCandidates(info);
		if (!offered.length) throw new Error("no full-length transcoding");
		const candidate = offered.find((c) => c.codec === "aac" || soundcloudCanPlay(SOUNDCLOUD_MIME[c.codec]));
		if (!candidate) throw new Error(`no format this player can play (offered: ${offered.map(soundcloudLabel).join(", ")})`);
		const query = info.track_authorization ? { track_authorization: info.track_authorization } : {};
		const data = await soundcloudCall(candidate.url, query);
		if (!data?.url) throw new Error("no stream URL in the response");
		if (candidate.protocol === "hls") {
			let playlist = parseHlsPlaylist(await (await curlFetch(data.url, { headers: soundcloudMediaHeaders })).text(), data.url);
			if (playlist.variant) playlist = parseHlsPlaylist(await (await curlFetch(playlist.variant, { headers: soundcloudMediaHeaders })).text(), playlist.variant);
			const first = playlist.init || playlist.segments[0];
			const res = await curlFetch(first, { headers: soundcloudMediaHeaders });
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const firstBytes = new Uint8Array(await res.arrayBuffer());
			if (playlist.init && soundcloudNeedsDecoding(candidate)) {
				const piece = await curlFetch(playlist.segments[0], { headers: soundcloudMediaHeaders });
				if (!piece.ok) throw new Error(`HTTP ${piece.status}`);
				sample = { init: firstBytes, piece: new Uint8Array(await piece.arrayBuffer()) };
			}
			return `hls_${candidate.codec}, ${playlist.segments.length} pieces${playlist.init ? ", fMP4" : ""}, first piece ${firstBytes.byteLength} bytes`;
		}
		const res = await curlFetch(data.url, { headers: { ...soundcloudMediaHeaders, range: "bytes=0-65535" } });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		return `${candidate.protocol}_${candidate.codec}, ${(await res.arrayBuffer()).byteLength} bytes`;
	});
	if (streamOk && sample) {
		await step("SoundCloud AAC decoder (FAAD2, WebAssembly)", async () => {
			const decoded = await soundcloudDecodeAac(sample.init, [sample.piece]);
			return `${decoded.frames} frames, ${decoded.sampleRate} Hz, ${decoded.channels} ch, ${decoded.blob.size} bytes of WAV`;
		});
	}
}