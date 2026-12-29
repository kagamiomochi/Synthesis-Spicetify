// Internet Archive: downloading the MP3 of a track.

import { curlFetch } from "../../net/curl.js";
import { assertPlaybackEnabled } from "../youtube/audio.js";
import { debug, throwIfAborted } from "../../util.js";
import { ARCHIVE_ORIGIN, archiveMetadata, archiveTracks, parseArchiveId } from "./api.js";

export async function archiveFetchAudio(track, { signal, onProgress, onStart, onChunk } = {}) {
	assertPlaybackEnabled();
	const { identifier } = parseArchiveId(track.id);
	const entry = archiveTracks(identifier, await archiveMetadata(identifier, signal)).find((other) => other.track.id === track.id);
	if (!entry) throw new Error("Internet Archive: the file is not available");

	const url = `${ARCHIVE_ORIGIN}/download/${encodeURIComponent(identifier)}/${entry.name.split("/").map(encodeURIComponent).join("/")}`;
	const res = await curlFetch(url, { method: "GET", signal });
	if (!res.ok) throw new Error(`Internet Archive media returned HTTP ${res.status}`);
	const total = Number(res.headers?.get?.("content-length")) || 0;
	const mime = "audio/mpeg";
	debug("archive", `${identifier}/${entry.name}: content-length ${total || "unknown"}`);
	onStart?.(mime);

	const parts = [];
	let received = 0;
	const reader = res.body.getReader();
	for (;;) {
		throwIfAborted(signal);
		const { done, value } = await reader.read();
		if (done) break;
		parts.push(value);
		onChunk?.(value);
		received += value.byteLength;
		if (total) onProgress?.(Math.min(received / total, 1));
	}
	throwIfAborted(signal);
	if (!received || (total && received < total * 0.98)) throw new Error("incomplete download");
	return { blob: new Blob(parts, { type: mime }), mime };
}
