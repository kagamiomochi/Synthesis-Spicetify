// Decoded PCM playback through Web Audio.

import { connectEqualizer, disconnectEqualizer } from "./equalizer.js";
import { handlePlayerEnded } from "./events.js";
import { updatePositionState } from "./media-session.js";
import { runtime } from "./state.js";
import { abortError, debug, debugError } from "../util.js";

// A SoundCloud track that is only offered as AAC is decoded in this page while it downloads (see
// soundcloudDownloadAacStreamed). Decoded audio cannot go through MediaSource, so it is scheduled on a Web Audio
// graph instead. The engine offers the parts of an audio element that the playback logic uses, so that it can take
// the element's place (`player`): Spotify stays the master clock and the engine follows it like the element does.

const PCM_LOOKAHEAD_SEC = 8; // how far ahead of the playhead decoded audio is handed to the audio graph
const PCM_TICK_MS = 200;
const PCM_START_DELAY_SEC = 0.03; // from "start" to the first sample, so that nothing is scheduled in the past
const PCM_RESUME_TIMEOUT_MS = 2500; // the context is held back by the autoplay policy: fall back to the whole file

let pcmContext = null;

// One context per sample rate, so that the decoded audio is not resampled block by block.
function getPcmContext(sampleRate) {
	if (pcmContext && pcmContext.state !== "closed" && pcmContext.sampleRate === sampleRate) return pcmContext;
	pcmContext?.close().catch(() => {});
	pcmContext = new AudioContext({ sampleRate, latencyHint: "playback" });
	return pcmContext;
}

function createPcmEngine({ onEnded, onTick } = {}) {
	const blocks = []; // { start, pcm, channels }; start is counted in frames (samples per channel)
	const sources = new Set(); // the buffer sources that are scheduled or playing
	const waiters = []; // play() calls that wait for the first block
	let totalFrames = 0;
	let sampleRate = 0;
	let channels = 0;
	let context = null;
	let gain = null;
	let timer = 0;
	let complete = false; // every block has arrived
	let wantPlay = false; // play() was called and pause() was not
	let running = false; // blocks are scheduled and the clock runs
	let stalled = false; // the playhead reached the end of the data that has arrived so far
	let finished = false; // played to the end of a complete stream
	let disposed = false;
	let anchor = 0; // the context time that track time 0 would have
	let basePosition = 0; // track time while the clock does not run
	let nextBlock = 0; // the next block to hand to the audio graph
	let volume = 1;
	let muted = false;

	const decodedEnd = () => (sampleRate ? totalFrames / sampleRate : 0);
	const applyGain = () => {
		if (gain) gain.gain.value = muted ? 0 : volume;
	};

	function position() {
		if (!running) return basePosition;
		return Math.max(basePosition, Math.min(context.currentTime - anchor, decodedEnd()));
	}

	function stopSources() {
		for (const source of sources) {
			source.onended = null;
			try {
				source.stop();
			} catch {
				// it has ended already
			}
			source.disconnect();
		}
		sources.clear();
	}

	// The index of the block that holds this frame.
	function blockIndexAt(frame) {
		let low = 0;
		let high = blocks.length - 1;
		while (low < high) {
			const middle = (low + high + 1) >> 1;
			if (blocks[middle].start <= frame) low = middle;
			else high = middle - 1;
		}
		return low;
	}

	function toAudioBuffer(block) {
		const frames = block.pcm.length / block.channels;
		const buffer = context.createBuffer(block.channels, frames, sampleRate);
		for (let c = 0; c < block.channels; c++) {
			const data = buffer.getChannelData(c);
			for (let i = 0, j = c; i < frames; i++, j += block.channels) data[i] = block.pcm[j] / 32768;
		}
		return buffer;
	}

	function schedule(index, when, offset) {
		const source = context.createBufferSource();
		source.buffer = toAudioBuffer(blocks[index]);
		source.connect(gain);
		source.onended = () => {
			sources.delete(source);
			source.disconnect();
			pump(); // events are not throttled like timers are while the window is in the background
		};
		sources.add(source);
		source.start(when, offset);
	}

	// Hands the blocks that are due within the look-ahead to the audio graph.
	function pump() {
		if (!running || disposed) return;
		const now = context.currentTime;
		while (nextBlock < blocks.length) {
			const when = anchor + blocks[nextBlock].start / sampleRate;
			if (when > now + PCM_LOOKAHEAD_SEC) break;
			if (when < now - 0.05) {
				// The page was too busy to hand the block over in time: start again from where the playhead is.
				startAt(Math.min(now - anchor, decodedEnd()));
				return;
			}
			schedule(nextBlock, Math.max(when, now), 0);
			nextBlock++;
		}
	}

	function done() {
		stopSources();
		running = false;
		stalled = false;
		wantPlay = false;
		finished = true;
		basePosition = decodedEnd();
		onEnded?.();
	}

	// Starts the clock at a track time (stops whatever was scheduled).
	function startAt(seconds) {
		stopSources();
		running = false;
		stalled = false;
		finished = false;
		const end = decodedEnd();
		basePosition = Math.min(Math.max(seconds, 0), end);
		if (!blocks.length) return;
		if (basePosition >= end - 0.005) {
			if (complete) done();
			else stalled = true; // wait for the next block
			return;
		}
		const index = blockIndexAt(Math.floor(basePosition * sampleRate));
		const when = context.currentTime + PCM_START_DELAY_SEC;
		anchor = when - basePosition;
		schedule(index, when, basePosition - blocks[index].start / sampleRate);
		nextBlock = index + 1;
		running = true;
		pump();
	}

	function tick() {
		if (disposed) return;
		if (running) {
			if (context.currentTime - anchor >= decodedEnd() - 0.005 && nextBlock >= blocks.length) {
				if (complete) {
					done();
				} else {
					// The decoder has not kept up: wait where the data ends.
					stopSources();
					running = false;
					stalled = true;
					basePosition = decodedEnd();
				}
			} else {
				pump();
			}
		}
		onTick?.();
	}

	function init(block) {
		try {
			context = getPcmContext(block.sampleRate);
			gain = context.createGain();
			connectEqualizer(context, gain);
		} catch (error) {
			error.streamUnsupported = true; // the caller waits for the whole file instead
			throw error;
		}
		sampleRate = block.sampleRate;
		channels = block.channels;
		applyGain();
		timer = setInterval(tick, PCM_TICK_MS);
		for (const waiter of waiters.splice(0)) waiter.resolve();
	}

	async function resumeContext() {
		if (context.state === "running") return;
		const unsupported = () => {
			const error = new Error("the audio context did not start");
			error.streamUnsupported = true;
			return error;
		};
		let timeout = 0;
		try {
			await Promise.race([
				context.resume(),
				new Promise((resolve, reject) => {
					timeout = setTimeout(() => reject(unsupported()), PCM_RESUME_TIMEOUT_MS);
				}),
			]);
		} finally {
			clearTimeout(timeout);
		}
		if (context.state !== "running") throw unsupported();
	}

	// Resolves once there is audio and the context runs.
	async function play() {
		if (disposed) throw abortError();
		wantPlay = true;
		if (finished) {
			finished = false;
			basePosition = 0; // like an audio element that has ended
		}
		if (!context) await new Promise((resolve, reject) => waiters.push({ resolve, reject }));
		await resumeContext();
		if (disposed) throw abortError();
		if (wantPlay && !running) startAt(basePosition);
	}

	function pause() {
		wantPlay = false;
		if (running) {
			basePosition = position();
			stopSources();
			running = false;
		}
		stalled = false;
	}

	function seek(seconds) {
		finished = false;
		const target = Number.isFinite(seconds) ? seconds : 0;
		if (wantPlay) startAt(target);
		else basePosition = Math.min(Math.max(target, 0), decodedEnd());
	}

	function addBlock(block) {
		if (disposed) return;
		if (!context) init(block);
		else if (block.sampleRate !== sampleRate || block.channels !== channels) throw new Error("the decoded stream changes its format");
		blocks.push({ start: totalFrames, pcm: block.pcm, channels });
		totalFrames += block.pcm.length / channels;
		if (wantPlay && !running) startAt(basePosition);
		else pump();
	}

	function end() {
		complete = true;
		if (stalled && wantPlay && basePosition >= decodedEnd() - 0.005) done();
	}

	function dispose() {
		if (disposed) return;
		disposed = true;
		clearInterval(timer);
		stopSources();
		try {
			if (context && gain) disconnectEqualizer(context, gain);
			else gain?.disconnect();
		} catch {
			// already disconnected
		}
		running = false;
		wantPlay = false;
		for (const waiter of waiters.splice(0)) waiter.reject(abortError());
	}

	return {
		get currentTime() {
			return position();
		},
		set currentTime(seconds) {
			seek(seconds);
		},
		get paused() {
			return !wantPlay;
		},
		get ended() {
			return finished;
		},
		// Only known once everything has been decoded (the callers then use the length of the track).
		get duration() {
			return complete ? decodedEnd() : NaN;
		},
		// One range: everything that has been decoded so far.
		get buffered() {
			const decoded = decodedEnd();
			return { length: decoded > 0 ? 1 : 0, start: () => 0, end: () => decoded };
		},
		get volume() {
			return volume;
		},
		set volume(value) {
			volume = value;
			applyGain();
		},
		get muted() {
			return muted;
		},
		set muted(value) {
			muted = Boolean(value);
			applyGain();
		},
		play,
		pause,
		addBlock,
		end,
		dispose,
		isComplete: () => complete,
	};
}

// The sink of a decoded stream: hands the PCM blocks to a PCM engine, which then is the `player`.
export function createPcmSink({ onAttached, onError }) {
	let engine = null;
	let dead = false;

	function fail(error) {
		(error?.streamUnsupported ? debug : debugError)("pcm", "failed:", error?.name, error?.message);
		dead = true;
		onError(error);
	}

	return {
		start() {
			if (dead || engine) return;
			if (typeof AudioContext === "undefined") {
				const error = new Error("Web Audio is not available");
				error.streamUnsupported = true;
				fail(error);
				return;
			}
			engine = createPcmEngine({ onEnded: handlePlayerEnded, onTick: () => updatePositionState(false) });
			runtime.player = engine;
			debug("pcm", "start: decoded audio is played through Web Audio");
			onAttached();
		},
		append(block) {
			if (dead || !engine) return;
			try {
				engine.addBlock(block);
			} catch (error) {
				fail(error);
			}
		},
		end() {
			if (!dead) engine?.end();
		},
		poke() {},
		isBlocked: () => false,
		isComplete: () => Boolean(engine?.isComplete()),
		dispose() {
			dead = true;
			engine?.dispose();
		},
	};
}