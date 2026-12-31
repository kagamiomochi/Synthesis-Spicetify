import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { FakeMedia, audio, installPlayer, resetPlayback, runClock, runtime, state, track } from "./helpers/playback.mjs";
import { installLocalStorage } from "./helpers/browser.mjs";
import { getAudioUrl } from "../src/playback/audio-cache.js";
import { providers } from "../src/providers/index.js";

installLocalStorage();
await import("../src/config.js");
providers.test = { fetchAudio: async () => ({ blob: new Blob(["audio"]) }) };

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

class FakeBiquad extends FakeNode {
	constructor() {
		super();
		this.type = "lowpass";
		this.frequency = { value: 350 };
		this.Q = { value: 1 };
		this.gain = { value: 0 };
	}
}

class FakeAudioContext {
	static last = null;
	constructor() {
		this.state = "running";
		this.destination = { name: "destination" };
		this.biquads = [];
		this.mediaSources = [];
		FakeAudioContext.last = this;
	}
	createBiquadFilter() {
		const filter = new FakeBiquad();
		this.biquads.push(filter);
		return filter;
	}
	createMediaElementSource(element) {
		const source = new FakeNode();
		source.element = element;
		this.mediaSources.push(source);
		return source;
	}
	resume() {
		this.state = "running";
		return Promise.resolve();
	}
}

Spicetify.Platform.EqualizerAPI = {
	isSupported: () => true,
	getFilters: async () => [
		{ key: "low", type: "lowshelf", frequency: 60, gain: 2 },
		{ key: "high", type: "highshelf", frequency: 15000, gain: -1 },
	],
	subscribeToEnabledState: () => ({ cancel() {} }),
	prefs: {
		get: async ({ key }) => ({ entries: { [key]: { bool: true } } }),
		sub: () => ({ cancel() {} }),
	},
};
globalThis.AudioContext = FakeAudioContext;
const { initEqualizer, prepareMainEqualizer } = await import("../src/playback/equalizer.js");
const { endCrossfade, spawnOutgoing } = await import("../src/playback/crossfade.js");
await initEqualizer();

beforeEach(() => {
	resetPlayback();
	installPlayer({ volume: 0.8 });
});
afterEach(() => {
	endCrossfade();
	mock.timers.reset();
	globalThis.AudioContext = FakeAudioContext;
});

test("a crossfade's second audio element follows the same equalizer and is released afterwards", async () => {
	await prepareMainEqualizer();
	const context = FakeAudioContext.last;
	assert.equal(context.mediaSources.length, 1);
	assert.equal(context.mediaSources[0].element, audio);
	assert.equal(context.biquads.length, 2);

	const current = track("hand-over");
	await getAudioUrl(current);
	state.current = current;
	audio.duration = 60;
	audio.setPosition(10, { playing: true });
	audio.volume = 0.8;
	FakeMedia.startLatencyMs = 60;

	assert.equal(await runClock(spawnOutgoing(runtime.playToken)), true);
	const out = runtime.outgoing;
	assert.equal(context.mediaSources.length, 2);
	const source = context.mediaSources[1];
	assert.equal(source.element, out.el);
	assert.deepEqual(source.connections, [context.biquads[0]]);

	endCrossfade();
	assert.deepEqual(source.connections, [], "the finished element is taken out of the chain");
	assert.deepEqual(context.mediaSources[0].connections, [context.biquads[0]], "the main audio stays routed");
});
