import assert from "node:assert/strict";
import { test } from "node:test";
import { alignSecondElement } from "../src/playback/align.js";

for (const method of ["log", "warn", "error"]) console[method] = () => {};

// A stand-in for an <audio> element whose clock runs on real time. `seekMs` is how long a seek takes and
// `latencyMs` how long play() needs before the first sample (the position then starts to advance).
class FakeAudio extends EventTarget {
	constructor({ seekMs = 0, latencyMs = 0, duration = 240, playRejects = false } = {}) {
		super();
		this.seekMs = seekMs;
		this.latencyMs = latencyMs;
		this.duration = duration;
		this.playRejects = playRejects;
		this.paused = true;
		this.ended = false;
		this.muted = false;
		this.position = 0;
		this.since = null;
	}
	get currentTime() {
		return this.since === null ? this.position : this.position + (performance.now() - this.since) / 1000;
	}
	set currentTime(value) {
		this.position = value;
		if (this.since !== null) this.since = performance.now();
		setTimeout(() => this.dispatchEvent(new Event("seeked")), this.seekMs);
	}
	play() {
		if (this.playRejects) return Promise.reject(new Error("refused"));
		this.paused = false;
		return new Promise((resolve) =>
			setTimeout(() => {
				this.since = performance.now();
				resolve();
			}, this.latencyMs)
		);
	}
	pause() {
		this.position = this.currentTime;
		this.since = null;
		this.paused = true;
	}
}

// The main audio is already playing.
function playingMain(at = 100) {
	const main = new FakeAudio();
	main.position = at;
	main.since = performance.now();
	main.paused = false;
	return main;
}

const never = () => false;

test("aligns within the tolerance and learns the start latency", async () => {
	const main = playingMain();
	const el = new FakeAudio({ seekMs: 80, latencyMs: 90 });
	const latency = { s: 0.06 };
	const offset = await alignSecondElement(main, el, { isStale: never, latency });
	assert.notEqual(offset, null);
	assert.ok(Math.abs(offset) <= 0.015, `offset ${offset}`);
	assert.ok(Math.abs(latency.s - 0.09) < 0.02, `learned latency ${latency.s}`);
	assert.ok(!main.paused, "the main audio must not be touched");
});

test("a good estimate is aligned on the first try", async () => {
	const main = playingMain();
	const el = new FakeAudio({ seekMs: 50, latencyMs: 70 });
	const offset = await alignSecondElement(main, el, { isStale: never, latency: { s: 0.07 } });
	assert.notEqual(offset, null);
	assert.ok(Math.abs(offset) <= 0.015);
});

test("a seek slower than the first lead is retried with a longer lead", async () => {
	const main = playingMain();
	const el = new FakeAudio({ seekMs: 450, latencyMs: 60 });
	const offset = await alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } });
	assert.notEqual(offset, null);
	assert.ok(Math.abs(offset) <= 0.015, `offset ${offset}`);
});

test("returns null when the track changes meanwhile", async () => {
	const main = playingMain();
	const el = new FakeAudio({ seekMs: 50, latencyMs: 60 });
	let calls = 0;
	const result = await alignSecondElement(main, el, { isStale: () => ++calls > 1, latency: { s: 0.06 } });
	assert.equal(result, null);
	assert.ok(!main.paused);
});

test("returns null when play() is refused", async () => {
	const main = playingMain();
	const el = new FakeAudio({ playRejects: true });
	assert.equal(await alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } }), null);
});

test("returns null when too little of the track is left", async () => {
	const main = playingMain(239);
	const el = new FakeAudio({ duration: 240 });
	assert.equal(await alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } }), null);
});
