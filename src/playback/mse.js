// Progressive playback: chunks are appended to a MediaSource while downloading.

import { audio } from "./state.js";
import { audioStateText, debug, debugError } from "../util.js";
import { logWarn } from "../log.js";

// Feeds downloaded chunks into a MediaSource attached to the shared <audio> element.
export function createMseSink({ expectedSec, onAttached, onError, onBlocked }) {
	const MAX_APPEND_BYTES = 512 * 1024;
	let mediaSource = null;
	let buffer = null;
	let objectUrl = "";
	let pending = [];
	let stalled = null; // a merged chunk that the browser refused for lack of space
	let blocked = false;
	let ended = false;
	let dead = false;
	let appended = 0;
	let updates = 0;

	function fail(error) {
		// An unsupported format is expected (the player then waits for the whole download), not an error.
		(error?.streamUnsupported ? debug : debugError)("mse", "failed:", error?.name, error?.message, "|", audioStateText(audio), "| audio.error:", audio.error?.code, audio.error?.message);
		dead = true;
		pending = [];
		stalled = null;
		onError(error);
	}

	// Some containers (fragmented MP4) report no duration up front. Use the track's known length.
	function applyDuration() {
		if (!expectedSec || mediaSource.readyState !== "open") return;
		if (Number.isFinite(mediaSource.duration) && mediaSource.duration >= expectedSec) return;
		try {
			mediaSource.duration = expectedSec;
		} catch {
			// Best effort only: the real duration becomes known once the stream ends.
		}
	}

	function pump() {
		if (dead || !buffer || buffer.updating || mediaSource.readyState !== "open") return;
		if (!stalled && !pending.length) {
			if (ended) {
				try {
					debug("mse", `endOfStream (${appended} appends), ${audioStateText(audio)}`);
					mediaSource.endOfStream();
				} catch (error) {
					logWarn("endOfStream failed", error);
				}
			}
			return;
		}

		let chunk = stalled;
		if (!chunk) {
			// Merge small network chunks, so that there are fewer appendBuffer calls.
			let count = 0;
			let size = 0;
			while (count < pending.length && size < MAX_APPEND_BYTES) size += pending[count++].byteLength;
			chunk = new Uint8Array(size);
			let offset = 0;
			for (const part of pending.splice(0, count)) {
				chunk.set(part, offset);
				offset += part.byteLength;
			}
		}
		try {
			buffer.appendBuffer(chunk);
			if (appended++ < 3) debug("mse", `append #${appended}: ${chunk.byteLength} bytes`);
			stalled = null;
			blocked = false;
		} catch (error) {
			if (error?.name !== "QuotaExceededError") {
				debugError("mse", `appendBuffer #${appended + 1} (${chunk.byteLength} bytes) threw`, error);
				fail(error);
				return;
			}
			debug("mse", "buffer full, waiting for playback to advance");
			// The browser's buffer is full of data ahead of the playhead (long tracks). Keep the chunk and
			// retry as playback advances: the browser then drops what has been played to make room.
			stalled = chunk;
			if (!blocked) {
				blocked = true;
				onBlocked?.();
			}
		}
	}

	return {
		start(mime) {
			if (dead || mediaSource) return;
			debug("mse", `start: ${mime}, supported: ${typeof MediaSource !== "undefined" && MediaSource.isTypeSupported(mime)}`);
			if (typeof MediaSource === "undefined" || !MediaSource.isTypeSupported(mime)) {
				const error = new Error(`MediaSource does not support ${mime}`);
				error.streamUnsupported = true;
				fail(error);
				return;
			}
			mediaSource = new MediaSource();
			objectUrl = URL.createObjectURL(mediaSource);
			mediaSource.addEventListener("sourceopen", () => {
				// The MediaSource also reopens after endOfStream() (e.g. on a seek), so create the buffer once.
				if (dead || buffer) return;
				try {
					buffer = mediaSource.addSourceBuffer(mime);
				} catch (error) {
					debugError("mse", "addSourceBuffer threw", error);
					fail(error);
					return;
				}
				debug("mse", `sourceopen: SourceBuffer created, mode ${buffer.mode}`);
				buffer.addEventListener("updateend", () => {
					if (updates++ < 3) debug("mse", `updateend #${updates}: ${audioStateText(audio)}`);
					applyDuration();
					pump();
				});
				buffer.addEventListener("error", () => fail(new Error("SourceBuffer error")));
				pump();
			});
			audio.src = objectUrl;
			onAttached();
		},
		append(chunk) {
			if (dead) return;
			pending.push(chunk);
			pump();
		},
		end() {
			ended = true;
			pump();
		},
		// Retries a refused chunk. Called while playback advances.
		poke() {
			if (blocked) pump();
		},
		isBlocked: () => blocked,
		// True once everything has been handed to the browser, so that nothing is left to wait for.
		isComplete: () => ended && !stalled && !pending.length && Boolean(buffer) && !buffer.updating,
		dispose() {
			dead = true;
			pending = [];
			stalled = null;
			if (objectUrl) URL.revokeObjectURL(objectUrl);
		},
	};
}