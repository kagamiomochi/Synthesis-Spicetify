// H.264 -> VP8 in a Worker with ffmpeg.wasm, for players without an H.264 decoder (see niconicoOpenVideo).
// Each HLS segment is turned into a WebM of its own that keeps the original timestamps, so that the segments
// can be appended to one SourceBuffer in any order.

export const FFMPEG_BASE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";
export const TRANSCODE_MIME = 'video/webm; codecs="vp8"';

// The worker's source. exec() blocks the worker, so stopping it means terminating it.
const workerSource = (base) => `
let core = null;
const ready = (async () => {
	const { default: createFFmpegCore } = await import("${base}/ffmpeg-core.js");
	const res = await fetch("${base}/ffmpeg-core.wasm");
	if (!res.ok) throw new Error("ffmpeg-core.wasm returned HTTP " + res.status);
	core = await createFFmpegCore({ wasmBinary: await res.arrayBuffer() });
})();
ready.catch(() => {});
onmessage = async ({ data: { id, bytes } }) => {
	try {
		await ready;
		// A message without bytes only asks whether the core has loaded.
		if (!bytes) return postMessage({ id });
		core.FS.writeFile("in.mp4", bytes);
		core.exec("-copyts", "-i", "in.mp4", "-an", "-vf", "scale=-2:'min(360,ih)'", "-fpsmax", "30",
			"-c:v", "libvpx", "-deadline", "realtime", "-cpu-used", "8", "-b:v", "800k", "out.webm");
		const code = core.ret;
		core.reset();
		if (code !== 0) throw new Error("ffmpeg exited with " + code);
		const out = core.FS.readFile("out.webm");
		core.FS.unlink("in.mp4");
		core.FS.unlink("out.webm");
		postMessage({ id, out }, [out.buffer]);
	} catch (error) {
		postMessage({ id, error: String(error?.message || error) });
	}
};`;

// One worker is kept for all tracks, so that the 32 MB core is loaded only once.
let shared = null; // { worker, url, pending: Map<id, { resolve, reject }>, lastId }

// Terminates the worker and frees the core (when conversion is turned off, or after an error).
export function closeTranscoder(reason = "transcoder closed") {
	if (!shared) return;
	const { worker, url, pending } = shared;
	shared = null;
	worker.terminate();
	URL.revokeObjectURL(url);
	for (const job of pending.values()) job.reject(new Error(reason));
}

function startWorker(base) {
	const url = URL.createObjectURL(new Blob([workerSource(base)], { type: "text/javascript" }));
	const worker = new Worker(url, { type: "module" });
	const pending = new Map();
	worker.onmessage = ({ data }) => {
		// The core may be unusable after a failure: start over next time.
		if (data.error) return closeTranscoder(data.error);
		pending.get(data.id)?.resolve(data.out);
		pending.delete(data.id);
	};
	worker.onerror = (event) => closeTranscoder(event.message || "transcoder worker failed");
	shared = { worker, url, pending, lastId: 0 };
}

// Returns { ready(), run(mp4Bytes) -> Promise<webm bytes> } for one video. Aborting the signal rejects what is
// waiting but leaves the worker running: a conversion that has started finishes and its result is dropped.
export function createTranscoder(signal, base = FFMPEG_BASE) {
	const send = (bytes) =>
		new Promise((resolve, reject) => {
			if (signal.aborted) return reject(new Error("aborted"));
			if (!shared) startWorker(base);
			const { worker, pending } = shared;
			const id = ++shared.lastId;
			const abort = () => {
				pending.delete(id);
				reject(new Error("aborted"));
			};
			signal.addEventListener("abort", abort, { once: true });
			const settle = (callback) => (value) => {
				signal.removeEventListener("abort", abort);
				callback(value);
			};
			pending.set(id, { resolve: settle(resolve), reject: settle(reject) });
			worker.postMessage({ id, bytes }, bytes ? [bytes.buffer] : []);
		});
	return { ready: () => send(), run: send };
}

// The segment to convert next: the first one not done that has not ended before the playback position.
// Segments behind the position are left out until the position goes back to them. -1: nothing left to do.
export function nextSegment(segments, done, position) {
	let end = 0;
	for (let i = 0; i < segments.length; i++) {
		end += segments[i].duration;
		if (end > position && !done.has(i)) return i;
	}
	return -1;
}
