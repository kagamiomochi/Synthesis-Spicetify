// Streaming a track into the audio element or the PCM engine, and switching to the finished Blob.

import { t } from "../i18n/index.js";
import { getAudioJob, peekAudioUrl } from "./audio-cache.js";
import { stopTrackAfterError } from "./control.js";
import { prepareMainEqualizer } from "./equalizer.js";
import { syncVolume } from "./events.js";
import { createMseSink } from "./mse.js";
import { createPcmSink } from "./pcm.js";
import { audio, runtime, state } from "./state.js";
import { PCM_STREAM_MIME } from "../providers/soundcloud/aac.js";
import { abortError, audioStateText, debug, debugError, notify } from "../util.js";
import { logError } from "../log.js";

// Picks the sink for what the download reports: PCM blocks go to the engine, bytes go to a MediaSource.
function createStreamSink(options) {
	let impl = null;
	return {
		start(mime) {
			if (impl) return;
			impl = mime === PCM_STREAM_MIME ? createPcmSink(options) : createMseSink(options);
			impl.start(mime);
		},
		append: (chunk) => impl?.append(chunk),
		end: () => impl?.end(),
		poke: () => impl?.poke(),
		isBlocked: () => Boolean(impl?.isBlocked()),
		isComplete: () => Boolean(impl?.isComplete()),
		dispose: () => impl?.dispose(),
	};
}

// Plays a track while it is still downloading. Resolves once playback has started. Rejects with an
// error whose streamUnsupported flag is set when the caller should fall back to a full download.
export function streamTrack(track, token, onProgress) {
	return new Promise((resolve, reject) => {
		const job = getAudioJob(track);
		if (onProgress) job.listeners.add(onProgress);

		let settled = false;
		const watchdog = setTimeout(() => {
			if (!settled) debugError("stream", `no playback 10 s after the start: ${audioStateText(audio)}, paused ${audio.paused}`);
		}, 10000);
		const settle = (fn, value) => {
			if (settled) return;
			settled = true;
			clearTimeout(watchdog);
			fn(value);
		};

		const sink = createStreamSink({
			expectedSec: (track.durationMs ?? 0) / 1000,
			onAttached: async () => {
				if (runtime.player === audio) await prepareMainEqualizer().catch(() => false);
				if (token !== runtime.playToken) return;
				syncVolume();
				// Resolves as soon as enough data is buffered to start, not when the download is done.
				debug("stream", "play() called");
				runtime.player.play().then(
					() => {
						debug("stream", `play() resolved: ${audioStateText(runtime.player)}`);
						settle(resolve);
					},
					(error) => {
						(error?.streamUnsupported ? debug : debugError)("stream", "play() rejected:", error?.name, error?.message);
						settle(reject, error);
					}
				);
			},
			onError: (error) => {
				if (!settled) settle(reject, error);
				else logError("stream error", error);
			},
			onBlocked: () => switchIfBlocked(),
		});
		runtime.activeStream = { job, sink, track, token, cancel: () => settle(reject, abortError()) };

		// A long track does not fit into the browser's buffer. Once the whole file has been downloaded,
		// continue from the finished Blob at the current position.
		function switchIfBlocked() {
			if (settled && job.finished && sink.isBlocked() && runtime.activeStream?.sink === sink) switchToBlob(track, token);
		}

		// Join the download: replay what has arrived so far, then follow it.
		job.sinks.add(sink);
		if (job.mime) sink.start(job.mime);
		for (const chunk of job.parts) sink.append(chunk);
		if (job.finished) sink.end();

		job.promise.then(
			() => switchIfBlocked(),
			(error) => {
				if (!settled) {
					settle(reject, error);
					return;
				}
				// The download died after playback had started: nothing more will arrive.
				if (token !== runtime.playToken || error?.name === "AbortError") return;
				notify(t("playFailed", error?.message || error), true);
				stopTrackAfterError();
			}
		);
	});
}

export function detachStream() {
	if (!runtime.activeStream) return;
	const { job, sink, cancel } = runtime.activeStream;
	runtime.activeStream = null;
	job.sinks.delete(sink);
	sink.dispose();
	runtime.player = audio; // the PCM engine, if there was one, is gone with its sink
	cancel();
}

// Replaces the stream by the finished download, keeping the position and the play state.
function switchToBlob(track, token, position = runtime.player.currentTime) {
	const url = peekAudioUrl(track);
	if (!url || token !== runtime.playToken) return false;
	const wasPlaying = !runtime.player.paused;
	const switchedAt = performance.now();
	detachStream();
	const equalizerReady = wasPlaying ? prepareMainEqualizer().catch(() => false) : Promise.resolve(false);
	audio.src = url;
	audio.addEventListener(
		"loadedmetadata",
		async () => {
			if (token !== runtime.playToken) return;
			// Spotify's clock keeps running while the Blob loads, so resuming at the old position would rewind.
			audio.currentTime = wasPlaying ? position + (performance.now() - switchedAt) / 1000 : position;
			if (!wasPlaying) return;
			await equalizerReady;
			if (token !== runtime.playToken) return;
			audio.play().catch(() => {});
		},
		{ once: true }
	);
	return true;
}

// While streaming, only positions inside the buffered data can be played.
export function seekAudio(seconds) {
	if (runtime.activeStream && !runtime.activeStream.sink.isComplete()) {
		const ranges = runtime.player.buffered;
		let inside = false;
		for (let i = 0; i < ranges.length; i++) {
			if (seconds >= ranges.start(i) && seconds <= ranges.end(i)) inside = true;
		}
		if (!inside) {
			// Data behind the playhead may have been dropped on a long track. The finished download has it all.
			if (runtime.activeStream.job.finished && switchToBlob(runtime.activeStream.track, runtime.activeStream.token, seconds)) return;
			if (ranges.length) {
				const first = ranges.start(0);
				seconds = Math.min(Math.max(seconds, first), Math.max(first, ranges.end(ranges.length - 1) - 1));
			}
		}
	}
	runtime.player.currentTime = seconds;
}

export function trackDurationSec() {
	return Number.isFinite(runtime.player.duration) ? runtime.player.duration : (state.current?.durationMs ?? 0) / 1000;
}