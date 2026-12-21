// Shared set-up for the tests of src/playback: the player state, a fake Spotify player and a timer runner.
// The fake media must be installed before state.js is loaded, so it is imported first.

import "./browser.mjs";
import { FakeMedia } from "./media.mjs";
import { mock } from "node:test";
import { audio, runtime, state } from "../../src/playback/state.js";

export { FakeMedia, audio, runtime, state };

const initialState = { ...state };
const initialRuntime = { ...runtime };
export const START = 1_800_000_000_000; // the mocked clock starts here

// Puts the shared state back as it was after loading, and starts a mocked clock.
export function resetPlayback({ timers = ["setTimeout", "setInterval", "Date"] } = {}) {
	mock.timers.reset();
	if (timers.length) mock.timers.enable({ apis: timers, now: START });
	Object.assign(state, initialState);
	Object.assign(runtime, initialRuntime);
	runtime.player = audio;
	audio.reset();
	FakeMedia.instances.length = 0;
	FakeMedia.startLatencyMs = 0;
}

// A fake Spicetify.Player. `p` holds what Spotify "is doing" and a log of what was asked of it.
export function installPlayer(initial = {}) {
	const p = { uri: null, playing: false, progressMs: 0, durationMs: 200000, volume: 1, mute: false, calls: [], ...initial };
	globalThis.Spicetify.Player = {
		get data() {
			return { item: { uri: p.uri } };
		},
		isPlaying: () => p.playing,
		getProgress: () => p.progressMs,
		getDuration: () => p.durationMs,
		getVolume: () => p.volume,
		getMute: () => p.mute,
		play() {
			p.calls.push("play");
			p.playing = true;
		},
		pause() {
			p.calls.push("pause");
			p.playing = false;
		},
		seek(ms) {
			p.calls.push(`seek ${ms}`);
			p.progressMs = ms;
		},
		next: () => p.calls.push("next"),
		back: () => p.calls.push("back"),
	};
	return p;
}

// Lets a promise that waits on mocked timers finish: the clock is moved on a little at a time, with the microtasks
// that depend on it given their turn in between.
export async function runClock(promise, stepMs = 1) {
	let done = false;
	promise.then(
		() => (done = true),
		() => (done = true)
	);
	for (let i = 0; !done && i < 200_000; i++) {
		mock.timers.tick(stepMs);
		await new Promise((resolve) => setImmediate(resolve));
	}
	return promise;
}

// Moves the clock on and lets what that triggers settle.
export async function advance(ms) {
	mock.timers.tick(ms);
	await new Promise((resolve) => setImmediate(resolve));
}

export const track = (id = "1", durationMs = 100000) => ({ provider: "test", id, title: `Song ${id}`, artists: ["Artist"], durationMs });
