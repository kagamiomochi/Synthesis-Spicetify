// SoundCloud: decoding AAC with FAAD2 (WebAssembly) into PCM or WAV.

import { FAAD2_URL, MODULE_LOAD_TIMEOUT_MS } from "../../constants.js";
import { curlFetch } from "../../net/curl.js";
import { soundcloudDownloadHls } from "./stream.js";
import { debug, throwIfAborted, withTimeout } from "../../util.js";

// ---- AAC without an AAC decoder in the player ----
// The Chromium inside Spotify has no AAC decoder and SoundCloud offers AAC only. So the fragmented MP4 is taken
// apart here and the AAC frames are decoded by FAAD2 (WebAssembly, loaded from the CDN like libcurl.js) while
// the pieces download. The PCM is played through Web Audio as it comes (see createPcmEngine) and is also
// collected into a WAV file for the cache.

const FAAD2_SAMPLE_RATES = { 1: 8000, 2: 16000, 3: 22050, 4: 32000, 5: 44100, 6: 48000, 7: 64000, 8: 88200, 9: 96000 };
const FAAD2_INPUT_CAPACITY = 1 << 15;
const FAAD2_OUTPUT_BYTES = 4096 * 2 * 4; // up to 4096 samples of two channels as float32

// The boxes of an MP4 between `start` and `end`: { type, start, body, end }.
function* mp4Boxes(bytes, start = 0, end = bytes.length) {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	let pos = start;
	while (pos + 8 <= end) {
		let size = view.getUint32(pos);
		const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
		let header = 8;
		if (size === 1) {
			size = Number(view.getBigUint64(pos + 8));
			header = 16;
		} else if (size === 0) {
			size = end - pos;
		}
		if (size < header || pos + size > end) break; // truncated
		yield { type, start: pos, body: pos + header, end: pos + size };
		pos += size;
	}
}

function mp4Child(bytes, parent, type, skip = 0) {
	for (const box of mp4Boxes(bytes, parent.body + skip, parent.end)) if (box.type === type) return box;
	return null;
}

function mp4Path(bytes, root, path) {
	let box = root;
	for (const type of path) {
		box = box && mp4Child(bytes, box, type);
		if (!box) return null;
	}
	return box;
}

// The AudioSpecificConfig, the channel count and the default sample size of an AAC init segment.
function readAacInit(init) {
	const view = new DataView(init.buffer, init.byteOffset, init.byteLength);
	const moov = mp4Child(init, { body: 0, end: init.length }, "moov");
	const stsd = mp4Path(init, moov, ["trak", "mdia", "minf", "stbl", "stsd"]);
	if (!stsd) throw new Error("no sample description in the init segment");
	// stsd: version + flags (4), entry count (4), then the sample entries
	const entry = mp4Boxes(init, stsd.body + 8, stsd.end).next().value;
	if (entry?.type !== "mp4a") throw new Error(`unexpected sample entry ${entry?.type}`);
	const channels = view.getUint16(entry.body + 16);
	// The entry has 28 bytes of audio fields, then child boxes; esds holds the descriptors.
	const esds = mp4Child(init, entry, "esds", 28);
	if (!esds) throw new Error("no esds box in the init segment");
	let p = esds.body + 4; // version + flags
	const descriptor = () => {
		const tag = init[p++];
		let length = 0;
		for (let i = 0; i < 4; i++) {
			const b = init[p++];
			length = (length << 7) | (b & 0x7f);
			if (!(b & 0x80)) break;
		}
		return { tag, length };
	};
	if (descriptor().tag !== 0x03) throw new Error("bad ES descriptor");
	p += 2; // ES_ID
	const flags = init[p++];
	if (flags & 0x80) p += 2; // stream dependence
	if (flags & 0x40) p += init[p] + 1; // URL
	if (flags & 0x20) p += 2; // OCR
	if (descriptor().tag !== 0x04) throw new Error("bad decoder config descriptor");
	p += 13; // object type, stream type, buffer size, max and average bitrate
	const specific = descriptor();
	if (specific.tag !== 0x05) throw new Error("no AudioSpecificConfig");
	const asc = init.slice(p, p + specific.length);
	const trex = mp4Path(init, moov, ["mvex", "trex"]);
	return { asc, channels, defaultSize: trex ? view.getUint32(trex.body + 16) : 0 };
}

// The raw AAC frames of one media segment (styp? moof mdat), found through the sample sizes of the trun box.
function readAacFragment(bytes, defaultSize = 0) {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const frames = [];
	const mdat = mp4Child(bytes, { body: 0, end: bytes.length }, "mdat");
	for (const moof of mp4Boxes(bytes)) {
		if (moof.type !== "moof") continue;
		for (const traf of mp4Boxes(bytes, moof.body, moof.end)) {
			if (traf.type !== "traf") continue;
			let sampleSize = defaultSize;
			for (const box of mp4Boxes(bytes, traf.body, traf.end)) {
				const flags = box.type === "tfhd" || box.type === "trun" ? view.getUint32(box.body) & 0xffffff : 0;
				if (box.type === "tfhd") {
					let q = box.body + 8; // version + flags, track ID
					if (flags & 0x1) q += 8; // base data offset: the offsets below stay relative to the moof box
					if (flags & 0x2) q += 4; // sample description index
					if (flags & 0x8) q += 4; // default sample duration
					if (flags & 0x10) sampleSize = view.getUint32(q);
				} else if (box.type === "trun") {
					const count = view.getUint32(box.body + 4);
					let q = box.body + 8;
					let pos = mdat ? mdat.body : 0;
					if (flags & 0x1) {
						pos = moof.start + view.getInt32(q);
						q += 4;
					}
					if (flags & 0x4) q += 4; // first sample flags
					for (let i = 0; i < count; i++) {
						if (flags & 0x100) q += 4; // duration
						let size = sampleSize;
						if (flags & 0x200) {
							size = view.getUint32(q);
							q += 4;
						}
						if (flags & 0x400) q += 4; // flags
						if (flags & 0x800) q += 4; // composition time offset
						if (!size || pos + size > bytes.length) throw new Error("truncated AAC fragment");
						frames.push(bytes.subarray(pos, pos + size));
						pos += size;
					}
				}
			}
		}
	}
	return frames;
}

let soundcloudFaad2Promise = null;

// FAAD2 as a WebAssembly module. If the page may not fetch the .wasm itself, it is fetched through the proxy.
function loadFaad2() {
	soundcloudFaad2Promise ??= (async () => {
		const factory = (await withTimeout(import(FAAD2_URL), MODULE_LOAD_TIMEOUT_MS, "FAAD2")).default;
		try {
			return await factory({});
		} catch (error) {
			debug("soundcloud", "FAAD2: loading the wasm directly failed, fetching it through the proxy:", error?.message || error);
			const res = await curlFetch(new URL("faad2_wasm.wasm", FAAD2_URL).href, { method: "GET" });
			if (!res.ok) throw new Error(`FAAD2 wasm returned HTTP ${res.status}`);
			return factory({ wasmBinary: new Uint8Array(await res.arrayBuffer()) });
		}
	})();
	soundcloudFaad2Promise.catch(() => {
		soundcloudFaad2Promise = null;
	});
	return soundcloudFaad2Promise;
}

// The FAAD2 module has one decoder, so tracks are decoded one at a time.
let soundcloudDecodeLock = Promise.resolve();
function withSoundcloudDecodeLock(task) {
	const run = soundcloudDecodeLock.then(task, task);
	soundcloudDecodeLock = run.catch(() => {});
	return run;
}

function wavHeader(dataBytes, sampleRate, channels) {
	const view = new DataView(new ArrayBuffer(44));
	const text = (offset, value) => [...value].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
	text(0, "RIFF");
	view.setUint32(4, 36 + dataBytes, true);
	text(8, "WAVEfmt ");
	view.setUint32(16, 16, true); // fmt chunk size
	view.setUint16(20, 1, true); // PCM
	view.setUint16(22, channels, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * channels * 2, true);
	view.setUint16(32, channels * 2, true);
	view.setUint16(34, 16, true);
	text(36, "data");
	view.setUint32(40, dataBytes, true);
	return view.buffer;
}

// The mime type that a download reports (onStart) when it hands decoded audio on. Its chunks are then
// { pcm: Int16Array (interleaved), sampleRate, channels } blocks instead of bytes (see createPcmEngine).
export const PCM_STREAM_MIME = "audio/x-synthesis-pcm";
const AAC_BLOCK_SECONDS = 1; // how much decoded audio is handed to the player at a time
const AAC_YIELD_FRAMES = 256; // AAC frames decoded between two yields to the UI

// A queue: the downloader pushes the pieces in, the decoder pulls them out.
function createPieceQueue() {
	const items = [];
	let waiting = null; // { resolve, reject } of a next() that has to wait
	let closed = false;
	let failure = null;
	const settle = (method, value) => {
		const pending = waiting;
		waiting = null;
		pending?.[method](value);
	};
	return {
		push(item) {
			if (waiting) settle("resolve", item);
			else items.push(item);
		},
		close() {
			closed = true;
			settle("resolve", null);
		},
		fail(error) {
			failure = error;
			settle("reject", error);
		},
		next() {
			if (failure) return Promise.reject(failure);
			if (items.length) return Promise.resolve(items.shift());
			if (closed) return Promise.resolve(null);
			return new Promise((resolve, reject) => {
				waiting = { resolve, reject };
			});
		},
	};
}

// Decodes an fMP4 AAC stream piece by piece. `pieces.next()` resolves with the init segment first, then with the
// media segments, and with null at the end. `onBlock({ pcm, sampleRate, channels })` gets about a second of 16 bit
// interleaved PCM at a time. Resolves with all the blocks (for a WAV file) and the format.
async function soundcloudDecodeAacStream(pieces, { signal, onBlock, hasInit = () => true } = {}) {
	const faad = await loadFaad2();
	return withSoundcloudDecodeLock(async () => {
		const began = performance.now();
		const init = await pieces.next();
		if (!init) throw new Error("empty HLS playlist");
		if (!hasInit()) throw new Error("AAC without an init segment (ADTS) is not supported");
		const { asc, defaultSize } = readAacInit(init);
		const inPtr = faad._malloc(FAAD2_INPUT_CAPACITY + 64);
		const outPtr = faad._malloc(FAAD2_OUTPUT_BYTES);
		try {
			const ascPtr = faad._malloc(asc.length);
			faad.HEAPU8.set(asc, ascPtr);
			const result = faad._init_decoder(ascPtr, asc.length);
			faad._free(ascPtr);
			if (result < 0) throw new Error(`FAAD2 could not start the decoder (${result}), ASC ${Array.from(asc, (b) => b.toString(16)).join(" ")}`);

			const blocks = [];
			let work = null; // the block that is being filled
			let capacity = 0; // samples (all channels) at which a block is handed on
			let filled = 0;
			let sampleRate = 0;
			let channels = 0;
			let dataBytes = 0;
			let frameCount = 0;
			let skipped = 0;
			const flush = () => {
				if (!filled) return;
				const block = { pcm: work.slice(0, filled), sampleRate, channels };
				filled = 0;
				dataBytes += block.pcm.byteLength;
				if (!blocks.length) debug("soundcloud", `FAAD2: first block after ${Math.round(performance.now() - began)} ms`);
				blocks.push(block);
				onBlock?.(block);
			};

			for (let piece = await pieces.next(); piece; piece = await pieces.next()) {
				throwIfAborted(signal);
				const frames = readAacFragment(piece, defaultSize);
				for (let i = 0; i < frames.length; i++) {
					if (i % AAC_YIELD_FRAMES === 0) {
						await new Promise((resolve) => setTimeout(resolve)); // keep the UI alive
						throwIfAborted(signal);
					}
					frameCount++;
					const frame = frames[i];
					if (frame.length > FAAD2_INPUT_CAPACITY) throw new Error(`AAC frame of ${frame.length} bytes is too large`);
					faad.HEAPU8.set(frame, inPtr);
					faad.HEAPU8.fill(0, inPtr + frame.length, inPtr + frame.length + 64);
					const packed = faad._decode_frame(inPtr, frame.length, outPtr, FAAD2_OUTPUT_BYTES);
					if (packed === 0 || (packed < 0 && packed > -1000)) {
						skipped++; // no output (decoder start-up) or a broken frame
						continue;
					}
					const rate = FAAD2_SAMPLE_RATES[(packed >>> 28) & 0xf];
					const count = packed & 0xffffff;
					const frameChannels = (packed >>> 24) & 0xf;
					if (!rate || !frameChannels || !count) {
						skipped++;
						continue;
					}
					if (!sampleRate) {
						sampleRate = rate;
						channels = frameChannels;
						capacity = Math.ceil(sampleRate * AAC_BLOCK_SECONDS) * channels;
						work = new Int16Array(capacity + FAAD2_OUTPUT_BYTES / 4); // room for the frame that crosses the limit
					} else if (rate !== sampleRate || frameChannels !== channels) {
						throw new Error("the AAC stream changes its format");
					}
					const raw = new Float32Array(faad.HEAPU8.buffer, outPtr, count);
					for (let k = 0; k < count; k++) work[filled + k] = Math.round(Math.max(-1, Math.min(1, raw[k])) * 32767);
					filled += count;
					if (filled >= capacity) flush();
				}
			}
			flush();
			throwIfAborted(signal);
			if (!blocks.length) throw new Error("FAAD2 decoded no audio");
			debug("soundcloud", `FAAD2: ${frameCount} frames (${skipped} without output) -> ${dataBytes} bytes of PCM, ${sampleRate} Hz, ${channels} ch, ${Math.round(performance.now() - began)} ms`);
			return { blocks, sampleRate, channels, dataBytes, frames: frameCount };
		} finally {
			faad._free(inPtr);
			faad._free(outPtr);
		}
	});
}

function wavBlob({ blocks, dataBytes, sampleRate, channels }) {
	return new Blob([wavHeader(dataBytes, sampleRate, channels), ...blocks.map((block) => block.pcm)], { type: "audio/wav" });
}

// Decodes an fMP4 AAC track that is already in memory (init segment + media segments) to a 16 bit WAV Blob.
export async function soundcloudDecodeAac(init, pieces, { signal } = {}) {
	const queue = createPieceQueue();
	for (const piece of [init, ...pieces]) queue.push(piece);
	queue.close();
	const decoded = await soundcloudDecodeAacStream(queue, { signal });
	return { blob: wavBlob(decoded), sampleRate: decoded.sampleRate, channels: decoded.channels, frames: decoded.frames };
}

// The pieces of an fMP4 AAC download are decoded while they download, and the decoded audio is handed on as it comes:
// onStart with PCM_STREAM_MIME before the first block, then onChunk for every block. The finished WAV is the return
// value, for the cache. `download({ signal, out, onProgress, onChunk })` is the service's own downloader: it hands the
// init segment first and then the media segments to onChunk, sets out.hasInit when there is an init segment, and
// resolves when everything is delivered.
export async function downloadAacStreamed(download, { signal, onProgress, onStart, onChunk } = {}) {
	const queue = createPieceQueue();
	const out = { hasInit: false };
	// The decoder can fail before the download is done: this stops the download then.
	const inner = new AbortController();
	const abortInner = () => inner.abort();
	signal?.addEventListener("abort", abortInner, { once: true });
	if (signal?.aborted) inner.abort();

	// A failed download reaches the decoder through the queue, so this promise never rejects.
	const downloading = download({
		signal: inner.signal,
		out,
		onProgress: (p) => onProgress?.(p * 0.95),
		onChunk: (bytes) => queue.push(bytes),
	}).then(
		() => queue.close(),
		(error) => queue.fail(error)
	);

	let started = false;
	try {
		const decoded = await soundcloudDecodeAacStream(queue, {
			signal,
			hasInit: () => out.hasInit,
			onBlock: (block) => {
				if (!started) {
					started = true;
					onStart?.(PCM_STREAM_MIME);
				}
				onChunk?.(block);
			},
		});
		await downloading;
		onProgress?.(1);
		return wavBlob(decoded);
	} finally {
		signal?.removeEventListener("abort", abortInner);
		inner.abort(); // nothing is left to stop once the download has finished
	}
}

// SoundCloud's HLS AAC: the same, with the HLS downloader of SoundCloud.
export const soundcloudDownloadAacStreamed = (url, codec, hooks) => downloadAacStreamed((options) => soundcloudDownloadHls(url, codec, options), hooks);
