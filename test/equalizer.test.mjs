import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { FakeMedia, audio, resetPlayback } from "./helpers/playback.mjs";
import { importFresh, installLocalStorage } from "./helpers/browser.mjs";

installLocalStorage();
const { resetConfig, saveConfig } = await import("../src/config.js");

const ENABLED_PREF = "audio.equalizer_v2";
const BANDS = [
	{ key: "audio.equalizer.low_shelf_gain_v2", type: "lowshelf", frequency: 60, gain: 2 },
	{ key: "audio.equalizer.low_peak_gain_v2", type: "peaking", frequency: 150, gain: -1 },
	{ key: "audio.equalizer.low_mid_peak_gain_v2", type: "peaking", frequency: 400, gain: 0.5 },
	{ key: "audio.equalizer.high_mid_peak_gain_v2", type: "peaking", frequency: 1000, gain: 1 },
	{ key: "audio.equalizer.high_peak_gain_v2", type: "peaking", frequency: 2400, gain: -2 },
	{ key: "audio.equalizer.high_shelf_gain_v2", type: "highshelf", frequency: 15000, gain: 3 },
];

class FakeNode {
	constructor(name = "node") {
		this.name = name;
		this.connections = [];
		this.disconnectCalls = 0;
	}
	connect(destination) {
		this.connections.push(destination);
		return destination;
	}
	disconnect() {
		this.connections = [];
		this.disconnectCalls++;
	}
}

class FakeBiquad extends FakeNode {
	constructor() {
		super("biquad");
		this.type = "lowpass";
		this.frequency = { value: 350 };
		this.Q = { value: 1 };
		this.gain = { value: 0 };
	}
}

class FakeAudioContext {
	static instances = [];
	static startState = "running";
	static resumeWorks = true;

	constructor() {
		this.state = FakeAudioContext.startState;
		this.destination = { name: "destination" };
		this.biquads = [];
		this.mediaSources = [];
		this.resumeCalls = 0;
		FakeAudioContext.instances.push(this);
	}
	createBiquadFilter() {
		const filter = new FakeBiquad();
		this.biquads.push(filter);
		return filter;
	}
	createMediaElementSource(element) {
		if (this.mediaSources.some((source) => source.element === element)) {
			throw new DOMException("already connected", "InvalidStateError");
		}
		const source = new FakeNode("media-element");
		source.element = element;
		this.mediaSources.push(source);
		return source;
	}
	resume() {
		this.resumeCalls++;
		if (FakeAudioContext.resumeWorks) this.state = "running";
		return Promise.resolve();
	}
}

function installEqualizerApi({ supported = true, enabled = true, filters = BANDS } = {}) {
	const state = {
		enabled,
		filters: filters.map((filter) => ({ ...filter })),
		enabledCallback: null,
		gainCallbacks: new Map(),
		watchers: [],
	};
	const prefs = {
		async get({ key }) {
			if (key === ENABLED_PREF) return { entries: { [key]: { bool: state.enabled } } };
			return { entries: {} };
		},
		sub({ key }, callback) {
			state.watchers.push({ key, callback });
			state.gainCallbacks.set(key, callback);
			return { cancel() {} };
		},
	};
	Spicetify.Platform.EqualizerAPI = {
		isSupported: () => supported,
		getFilters: async () => state.filters.map((filter) => ({ ...filter })),
		subscribeToEnabledState(callback) {
			state.enabledCallback = callback;
			return { cancel() {} };
		},
		prefs,
	};
	state.setEnabled = (value) => {
		state.enabled = value;
		state.enabledCallback?.(value);
	};
	state.setGain = (index, gain) => {
		state.filters[index].gain = gain;
		state.gainCallbacks.get(state.filters[index].key)?.({ entries: {} });
	};
	return state;
}

const settle = () => new Promise((resolve) => setImmediate(resolve));

beforeEach(() => {
	resetPlayback();
	resetConfig();
	Spicetify.Platform = {};
	FakeAudioContext.instances.length = 0;
	FakeAudioContext.startState = "running";
	FakeAudioContext.resumeWorks = true;
	globalThis.AudioContext = FakeAudioContext;
});
afterEach(() => {
	resetConfig();
	Spicetify.Platform = {};
});

test("without EqualizerAPI the equalizer leaves the audio untouched", async () => {
	const eq = await importFresh("../../src/playback/equalizer.js");
	assert.equal(await eq.prepareMainEqualizer(), false);
	const context = new FakeAudioContext();
	const source = new FakeNode("pcm-gain");
	eq.connectEqualizer(context, source);
	assert.deepEqual(source.connections, [context.destination]);
	assert.equal(context.biquads.length, 0);
	assert.equal(FakeAudioContext.instances.length, 1, "no audio context is made just for the equalizer");
});

test("a Spotify build without equalizer support keeps the native path", async () => {
	installEqualizerApi({ supported: false });
	const eq = await importFresh("../../src/playback/equalizer.js");
	await eq.initEqualizer();
	assert.equal(await eq.prepareMainEqualizer(), false);
	const context = new FakeAudioContext();
	const source = new FakeNode("pcm-gain");
	eq.connectEqualizer(context, source);
	assert.deepEqual(source.connections, [context.destination]);
	assert.equal(context.biquads.length, 0);
	assert.equal(FakeAudioContext.instances.length, 1);
});

test("six bands wrap the source and follow gain and enabled changes", async () => {
	const state = installEqualizerApi();
	const eq = await importFresh("../../src/playback/equalizer.js");
	await eq.initEqualizer();
	const context = new FakeAudioContext();
	const source = new FakeNode("pcm-gain");
	eq.connectEqualizer(context, source);

	assert.equal(context.biquads.length, 6);
	assert.deepEqual(context.biquads.map((filter) => filter.type), ["lowshelf", "peaking", "peaking", "peaking", "peaking", "highshelf"]);
	assert.deepEqual(context.biquads.map((filter) => filter.frequency.value), [60, 150, 400, 1000, 2400, 15000]);
	assert.deepEqual(context.biquads.map((filter) => filter.gain.value), [2, -1, 0.5, 1, -2, 3]);
	for (const filter of context.biquads.slice(1, -1)) assert.equal(filter.Q.value, 1, "peak filters use Q = 1");
	assert.deepEqual(source.connections, [context.biquads[0]]);
	for (let i = 0; i < 5; i++) assert.deepEqual(context.biquads[i].connections, [context.biquads[i + 1]]);
	assert.deepEqual(context.biquads[5].connections, [context.destination]);

	state.setGain(0, 5.5);
	await settle();
	assert.equal(context.biquads.length, 6, "a gain change reuses the same filters");
	assert.equal(context.biquads[0].gain.value, 5.5);

	state.setEnabled(false);
	assert.deepEqual(source.connections, [context.destination], "the disabled equalizer is bypassed");
	for (const filter of context.biquads) assert.deepEqual(filter.connections, []);

	state.setEnabled(true);
	assert.equal(context.biquads.length, 12, "the filters are built again when it is turned on");
	assert.deepEqual(source.connections, [context.biquads[6]]);
	assert.equal(context.biquads[6].gain.value, 5.5);
});

test("the settings switch bypasses the filters and applies them again", async () => {
	installEqualizerApi();
	const eq = await importFresh("../../src/playback/equalizer.js");
	await eq.initEqualizer();
	const context = new FakeAudioContext();
	const source = new FakeNode("pcm-gain");

	saveConfig({ equalizerEnabled: false });
	eq.equalizerConfigChanged();
	eq.connectEqualizer(context, source);
	assert.equal(context.biquads.length, 0);
	assert.deepEqual(source.connections, [context.destination]);

	saveConfig({ equalizerEnabled: true });
	eq.equalizerConfigChanged();
	assert.equal(context.biquads.length, 6);
	assert.deepEqual(source.connections, [context.biquads[0]]);

	saveConfig({ equalizerEnabled: false });
	eq.equalizerConfigChanged();
	assert.deepEqual(source.connections, [context.destination]);
});

test("prepareMainEqualizer routes the shared audio element once", async () => {
	installEqualizerApi();
	const eq = await importFresh("../../src/playback/equalizer.js");
	assert.equal(await eq.prepareMainEqualizer(), true);
	assert.equal(FakeAudioContext.instances.length, 1);
	const context = FakeAudioContext.instances[0];
	assert.equal(context.mediaSources.length, 1);
	assert.equal(context.mediaSources[0].element, audio);
	assert.deepEqual(context.mediaSources[0].connections, [context.biquads[0]]);
	assert.equal(context.biquads.length, 6);

	assert.equal(await eq.prepareMainEqualizer(), true);
	assert.equal(context.mediaSources.length, 1, "the element is never routed twice");

	const second = new FakeMedia();
	assert.equal(eq.routeAudioElement(second), true);
	assert.equal(context.mediaSources.length, 2);
	const secondSource = context.mediaSources[1];
	assert.equal(secondSource.element, second);
	assert.deepEqual(secondSource.connections, [context.biquads[0]]);

	eq.releaseAudioElement(second);
	assert.deepEqual(secondSource.connections, [], "a finished element is taken out of the chain");
	assert.deepEqual(context.mediaSources[0].connections, [context.biquads[0]], "the main element stays");
});

test("a suspended context is resumed before the shared element is routed", async () => {
	installEqualizerApi();
	FakeAudioContext.startState = "suspended";
	const eq = await importFresh("../../src/playback/equalizer.js");
	assert.equal(await eq.prepareMainEqualizer(), true);
	const context = FakeAudioContext.instances[0];
	assert.equal(context.state, "running");
	assert.equal(context.resumeCalls, 1);
	assert.equal(context.mediaSources.length, 1);
});

test("a context that cannot resume leaves the audio element on native playback", async () => {
	installEqualizerApi();
	FakeAudioContext.startState = "suspended";
	FakeAudioContext.resumeWorks = false;
	const eq = await importFresh("../../src/playback/equalizer.js");
	assert.equal(await eq.prepareMainEqualizer(), false);
	const context = FakeAudioContext.instances[0];
	assert.equal(context.state, "suspended");
	assert.equal(context.mediaSources.length, 0, "a muted Web Audio route is never used");
	assert.equal(context.biquads.length, 0);
});

test("a preset that cannot be read is ignored", async () => {
	installEqualizerApi();
	Spicetify.Platform.EqualizerAPI.getFilters = async () => {
		throw new Error("prefs unavailable");
	};
	const eq = await importFresh("../../src/playback/equalizer.js");
	await eq.initEqualizer();
	assert.equal(await eq.prepareMainEqualizer(), false);
	assert.equal(FakeAudioContext.instances.length, 0);
});
