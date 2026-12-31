// Mirrors Spotify's built-in equalizer onto the audio that Synthesis plays itself.
// Spotify's equalizer runs in its own playback pipeline, while our tracks come from a shared <audio> element or
// from Web Audio. The same six biquads are rebuilt in Web Audio from the settings that EqualizerAPI exposes.

import { config } from "../config.js";
import { debug, logWarn } from "../log.js";
import { audio } from "./state.js";

const ENABLED_PREF = "audio.equalizer_v2";
const READY_TIMEOUT_MS = 1000; // playback does not wait longer than this for the API at the first start
const RESUME_TIMEOUT_MS = 1500; // an audio context held back by the autoplay policy falls back to native playback
const BAND_Q = 1; // Spotify's peak filters use Q = 1
const FILTER_TYPES = new Set(["lowshelf", "peaking", "highshelf"]);

let initialized = false;
let readyPromise = null;
let resolveReady = null;
let ready = false;

let supported = false;
let spotifyEnabled = false;
let bands = []; // { key, frequency, type, gain }

let elementContext = null;
let elementResumePromise = null;
let mainRoutePromise = null;

const chains = new Set();
const chainByContext = new WeakMap();
const routedElements = new WeakSet();
const elementSources = new WeakMap(); // element -> { context, source }

function getApi() {
	const api = globalThis.Spicetify?.Platform?.EqualizerAPI;
	return api && typeof api === "object" ? api : null;
}

function featureAvailable() {
	return supported && bands.length > 0 && Boolean(config.equalizerEnabled);
}

function equalizerActive() {
	return featureAvailable() && spotifyEnabled;
}

function bandShape() {
	return bands.map((band) => `${band.key}:${band.frequency}:${band.type}`).join("|");
}

function disconnect(node) {
	try {
		node.disconnect();
	} catch {
		// already disconnected
	}
}

function setDirect(chain) {
	if (chain.mode === "direct") return;
	for (const filter of chain.filters) disconnect(filter);
	chain.filters = [];
	chain.shape = "";
	chain.mode = "direct";
	for (const source of chain.inputs) {
		disconnect(source);
		source.connect(chain.context.destination);
	}
}

function connectSource(chain, source) {
	disconnect(source);
	if (chain.mode === "filters" && chain.filters.length) source.connect(chain.filters[0]);
	else source.connect(chain.context.destination);
}

function syncChain(chain) {
	if (chain.context.state === "closed") {
		chains.delete(chain);
		chainByContext.delete(chain.context);
		chain.inputs.clear();
		return;
	}
	if (!equalizerActive()) {
		setDirect(chain);
		return;
	}
	const shape = bandShape();
	if (chain.mode === "filters" && chain.shape === shape) {
		for (let i = 0; i < chain.filters.length; i++) chain.filters[i].gain.value = bands[i].gain;
		return;
	}
	// The bands or their order changed: build the chain anew.
	let nodes;
	try {
		nodes = bands.map((band) => {
			const node = chain.context.createBiquadFilter();
			node.type = band.type;
			node.frequency.value = band.frequency;
			if (band.type === "peaking" && node.Q) node.Q.value = BAND_Q;
			node.gain.value = band.gain;
			return node;
		});
	} catch (error) {
		debug("equalizer", "could not create filters:", error?.name, error?.message);
		setDirect(chain);
		return;
	}
	for (let i = 0; i < nodes.length; i++) {
		if (i + 1 < nodes.length) nodes[i].connect(nodes[i + 1]);
		else nodes[i].connect(chain.context.destination);
	}
	for (const source of chain.inputs) {
		disconnect(source);
		source.connect(nodes[0]);
	}
	for (const filter of chain.filters) disconnect(filter);
	chain.filters = nodes;
	chain.mode = "filters";
	chain.shape = shape;
}

function updateChains() {
	for (const chain of [...chains]) syncChain(chain);
}

function getChain(context) {
	let chain = chainByContext.get(context);
	if (chain && chain.context.state === "closed") {
		chains.delete(chain);
		chain = null;
	}
	if (chain) return chain;
	chain = { context, inputs: new Set(), filters: [], mode: "none", shape: "" };
	chainByContext.set(context, chain);
	chains.add(chain);
	return chain;
}

// Connects an audio source (a PCM gain node, or a MediaElementAudioSourceNode) so that it goes through the
// equalizer when it is active, and straight to the destination otherwise. The chain follows later changes.
export function connectEqualizer(context, source) {
	const chain = getChain(context);
	syncChain(chain);
	if (chain.inputs.has(source)) return;
	chain.inputs.add(source);
	connectSource(chain, source);
}

// Removes a source again (a PCM engine that was disposed, or a finished crossfade element).
export function disconnectEqualizer(context, source) {
	const chain = chainByContext.get(context);
	if (chain) {
		chain.inputs.delete(source);
		if (!chain.inputs.size) {
			for (const filter of chain.filters) disconnect(filter);
			chain.filters = [];
			chain.shape = "";
			chain.mode = "none";
			chainByContext.delete(chain.context);
			chains.delete(chain);
		}
	}
	disconnect(source);
}

function getElementContext() {
	if (elementContext && elementContext.state !== "closed") return elementContext;
	if (typeof AudioContext === "undefined") return null;
	try {
		elementContext = new AudioContext({ latencyHint: "playback" });
	} catch (error) {
		debug("equalizer", "could not create an audio context:", error?.name, error?.message);
		elementContext = null;
	}
	return elementContext;
}

async function resumeContext(context, timeoutMs) {
	if (context.state === "running") return true;
	let timer = 0;
	try {
		await Promise.race([
			Promise.resolve().then(() => context.resume()),
			new Promise((_, reject) => {
				timer = setTimeout(() => reject(new Error("audio context did not start")), timeoutMs);
			}),
		]);
	} catch (error) {
		debug("equalizer", "audio context did not start:", error?.message || error);
		return false;
	} finally {
		clearTimeout(timer);
	}
	return context.state === "running";
}

function resumeElementContext() {
	const context = getElementContext();
	if (!context) return Promise.resolve(false);
	if (context.state === "running") return Promise.resolve(true);
	if (!elementResumePromise) {
		elementResumePromise = resumeContext(context, RESUME_TIMEOUT_MS).finally(() => {
			elementResumePromise = null;
		});
	}
	return elementResumePromise;
}

function routeElement(context, element) {
	if (routedElements.has(element)) return true;
	if (typeof context.createMediaElementSource !== "function") return false;
	let source;
	try {
		source = context.createMediaElementSource(element);
	} catch (error) {
		debug("equalizer", "could not route an audio element:", error?.name, error?.message);
		return false;
	}
	routedElements.add(element);
	elementSources.set(element, { context, source });
	try {
		connectEqualizer(context, source);
	} catch (error) {
		debug("equalizer", "could not connect a routed audio element:", error?.name, error?.message);
		disconnectEqualizer(context, source);
		try {
			source.connect(context.destination);
		} catch {
			// nothing more can be done for this element
		}
	}
	debug("equalizer", "routed an audio element through Web Audio");
	return true;
}

// Routes a secondary element (the outgoing track of a crossfade) through the already running element context.
export function routeAudioElement(element) {
	const context = elementContext;
	if (!context || context.state !== "running") return false;
	return routeElement(context, element);
}

// Drops a routed secondary element when it is finished, so the chain does not keep its source.
export function releaseAudioElement(element) {
	const entry = elementSources.get(element);
	if (!entry) return;
	elementSources.delete(element);
	disconnectEqualizer(entry.context, entry.source);
}

function hasAudioSource(element) {
	return Boolean(element.getAttribute?.("src") || element.currentSrc || element.src);
}

function routeMainElement() {
	if (routedElements.has(audio)) {
		return resumeElementContext().then((running) => {
			if (!running) debug("equalizer", "the audio context did not resume");
			return true;
		});
	}
	if (mainRoutePromise) return mainRoutePromise;
	mainRoutePromise = (async () => {
		const running = await resumeElementContext();
		if (!running) return false; // leave the element playing natively rather than through a silent context
		const context = elementContext;
		return context ? routeElement(context, audio) : false;
	})().finally(() => {
		mainRoutePromise = null;
	});
	return mainRoutePromise;
}

function afterEqualizerChange() {
	updateChains();
	if (featureAvailable() && !routedElements.has(audio) && hasAudioSource(audio)) {
		routeMainElement().catch((error) => debug("equalizer", "could not route the active audio:", error?.message || error));
	}
}

function setSpotifyEnabled(enabled) {
	if (spotifyEnabled === enabled) return;
	spotifyEnabled = enabled;
	debug("equalizer", `Spotify equalizer ${enabled ? "on" : "off"}`);
	afterEqualizerChange();
}

async function readEnabled(api) {
	const prefs = api.prefs;
	if (!prefs || typeof prefs.get !== "function") return;
	try {
		const result = await prefs.get({ key: ENABLED_PREF });
		const value = result?.entries?.[ENABLED_PREF]?.bool;
		if (typeof value === "boolean") setSpotifyEnabled(value);
	} catch (error) {
		debug("equalizer", "could not read the enabled state:", error?.message || error);
	}
}

async function refreshBands(api = getApi()) {
	if (!api || typeof api.getFilters !== "function") return;
	const list = await api.getFilters();
	if (!Array.isArray(list)) return;
	const next = [];
	for (const item of list) {
		if (!item || typeof item.key !== "string" || !FILTER_TYPES.has(item.type)) continue;
		const frequency = Number(item.frequency);
		if (!Number.isFinite(frequency) || frequency <= 0) continue;
		const gain = Number(item.gain);
		next.push({ key: item.key, frequency, type: item.type, gain: Number.isFinite(gain) ? gain : 0 });
	}
	bands = next;
	afterEqualizerChange();
}

let refreshQueued = false;
function scheduleRefresh() {
	if (refreshQueued) return;
	refreshQueued = true;
	Promise.resolve().then(async () => {
		refreshQueued = false;
		try {
			await refreshBands();
		} catch (error) {
			logWarn("equalizer: could not reload the bands", error);
		}
	});
}

function subscribeGainChanges(api) {
	const prefs = api.prefs;
	if (!prefs || typeof prefs.sub !== "function") return;
	for (const band of bands) {
		try {
			prefs.sub({ key: band.key }, scheduleRefresh);
		} catch (error) {
			debug("equalizer", "could not watch a band:", error?.message || error);
		}
	}
}

async function setupEqualizer() {
	const api = getApi();
	if (!api) {
		debug("equalizer", "EqualizerAPI is not available on this Spotify build");
		return;
	}
	if (typeof api.isSupported === "function") {
		let ok = false;
		try {
			ok = api.isSupported();
		} catch (error) {
			debug("equalizer", "isSupported failed:", error?.message || error);
		}
		if (!ok) {
			debug("equalizer", "the built-in equalizer is not supported on this Spotify build");
			return;
		}
	}
	if (typeof api.subscribeToEnabledState === "function") {
		try {
			api.subscribeToEnabledState((enabled) => setSpotifyEnabled(Boolean(enabled)));
		} catch (error) {
			logWarn("equalizer: could not watch the enabled state", error);
		}
	}
	const enabledRead = readEnabled(api);
	supported = true;
	await refreshBands(api);
	subscribeGainChanges(api);
	await enabledRead;
	debug("equalizer", `ready: Spotify equalizer ${spotifyEnabled ? "on" : "off"}, ${bands.length} bands`);
}

function onAudioPlay() {
	if (!featureAvailable()) return;
	if (!routedElements.has(audio)) {
		routeMainElement().catch((error) => debug("equalizer", "could not route the playing audio:", error?.message || error));
		return;
	}
	resumeElementContext().catch(() => {});
}

function waitUntilReady() {
	if (ready) return Promise.resolve();
	return new Promise((resolve) => {
		let done = false;
		let timer = 0;
		const finish = () => {
			if (done) return;
			done = true;
			clearTimeout(timer);
			resolve();
		};
		timer = setTimeout(finish, READY_TIMEOUT_MS);
		readyPromise.then(finish);
	});
}

// Starts watching Spotify's equalizer. Safe to call more than once; resolves when the initial state is loaded
// (or when the API is not available).
export function initEqualizer() {
	if (initialized) return readyPromise;
	initialized = true;
	readyPromise = new Promise((resolve) => {
		resolveReady = resolve;
	});
	audio.addEventListener?.("play", onAudioPlay);
	setupEqualizer()
		.catch((error) => logWarn("equalizer setup failed", error))
		.finally(() => {
			ready = true;
			resolveReady?.();
		});
	return readyPromise;
}

// Called from the settings when the switch changes. Routing can only be added, never taken away, so turning
// the setting off bypasses the filters and leaves the player alone.
export function equalizerConfigChanged() {
	afterEqualizerChange();
}

// Called before playback starts, so that the shared element can be routed while the audio context is allowed
// to start. Returns whether the element is routed through Web Audio.
export async function prepareMainEqualizer() {
	if (!config.equalizerEnabled) return false;
	if (!initialized) initEqualizer();
	await waitUntilReady();
	if (!featureAvailable()) return false;
	return routeMainElement();
}
