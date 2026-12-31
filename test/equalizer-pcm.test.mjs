import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { resetPlayback, runtime } from "./helpers/playback.mjs";
import { installLocalStorage } from "./helpers/browser.mjs";

installLocalStorage();
await import("../src/config.js");
const { initEqualizer } = await import("../src/playback/equalizer.js");
const { createPcmSink } = await import("../src/playback/pcm.js");

const ENABLED_PREF = "audio.equalizer_v2";
const BANDS = [
	{ key: "low", type: "lowshelf", frequency: 60, gain: 2 },
	{ key: "low-mid", type: "peaking", frequency: 150, gain: -1 },
	{ key: "mid", type: "peaking", frequency: 400, gain: 0.5 },
	{ key: "high-mid", type: "peaking", frequency: 1000, gain: 1 },
	{ key: "high", type: "peaking", frequency: 2400, gain: -2 },
	{ key: "high-shelf", type: "highshelf", frequency: 15000, gain: 3 },
];

class FakeNode {
	constructor() {
		this.connections = [];
	}
	connect(destination) {
		this.connections.push(destination);
		return destination;
	}
	disconnect() {
		this.connections = [];
	}
}

class FakeGain extends FakeNode {
	constructor() {
		super();
		this.gain = { value: 1 };
	}
}

class FakeBiquad extends FakeNode {
	constructor() {
		super();
		this.type = "lowpass";
		this.frequency = { value: 350 };
		this.Q = { value: 1 };
		this.gain = { value: 0 };
	}
}

class FakeContext {
	static last = null;
	constructor({ sampleRate } = {}) {
		this.sampleRate = sampleRate;
		this.currentTime = 0;
		this.state = "running";
		this.destination = { name: "destination" };
		this.biquads = [];
		this.gainNode = null;
		FakeContext.last = this;
	}
	createGain() {
		this.gainNode = new FakeGain();
		return this.gainNode;
	}
	createBiquadFilter() {
		const filter = new FakeBiquad();
		this.biquads.push(filter);
		return filter;
	}
	createBuffer(channels, frames) {
		const data = Array.from({ length: channels }, () => new Float32Array(frames));
		return { numberOfChannels: channels, getChannelData: (channel) => data[channel] };
	}
	createBufferSource() {
		return { connect() {}, disconnect() {}, start() {}, stop() {}, onended: null };
	}
	resume() {
		this.state = "running";
		return Promise.resolve();
	}
	close() {
		this.state = "closed";
		return Promise.resolve();
	}
}

Spicetify.Platform.EqualizerAPI = {
	isSupported: () => true,
	getFilters: async () => BANDS.map((band) => ({ ...band })),
	subscribeToEnabledState: () => ({ cancel() {} }),
	prefs: {
		get: async ({ key }) => ({ entries: { [key]: { bool: true } } }),
		sub: () => ({ cancel() {} }),
	},
};
globalThis.AudioContext = FakeContext;
await initEqualizer();

beforeEach(() => resetPlayback());
afterEach(() => {
	FakeContext.last = null;
});

test("a PCM stream's gain node goes through the equalizer and is removed when disposed", () => {
	const errors = [];
	const sink = createPcmSink({ onAttached() {}, onError: (error) => errors.push(error) });
	sink.start();
	sink.append({ sampleRate: 8000, channels: 1, pcm: new Int16Array(16000) });
	assert.ok(runtime.player !== undefined);
	assert.deepEqual(errors, []);

	const context = FakeContext.last;
	assert.ok(context);
	const gain = context.gainNode;
	assert.equal(context.biquads.length, 6);
	assert.deepEqual(gain.connections, [context.biquads[0]]);
	assert.deepEqual(context.biquads.map((filter) => filter.gain.value), [2, -1, 0.5, 1, -2, 3]);
	assert.deepEqual(context.biquads[5].connections, [context.destination]);

	sink.dispose();
	assert.deepEqual(gain.connections, [], "the disposed gain is taken out of the chain");
	for (const filter of context.biquads) assert.deepEqual(filter.connections, []);
});
