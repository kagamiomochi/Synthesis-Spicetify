// A stand-in for an <audio> element whose clock follows Date.now(), so a test that mocks Date (node:test
// mock.timers) decides what the "playhead" does. Importing this file also makes it the global `Audio`, which
// state.js (the shared player) and crossfade.js (the second element) construct. Import it before any src module.

// The extension logs a lot with its own prefix; that is noise in a test run. Everything else still gets through.
for (const name of ["log", "warn", "error"]) {
	const original = console[name].bind(console);
	console[name] = (first, ...rest) => {
		if (typeof first === "string" && first.startsWith("[Synthesis Spicetify]")) return;
		original(first, ...rest);
	};
}

export class FakeMedia extends EventTarget {
	static instances = []; // every element made so far, newest last (the second element of a crossfade is the last one)
	static startLatencyMs = 0; // play() to the first sample, for elements made from now on

	constructor() {
		super();
		FakeMedia.instances.push(this);
		this.startLatencyMs = FakeMedia.startLatencyMs;
		this.reset();
	}

	reset() {
		this.duration = 60;
		this.paused = true;
		this.preload = "";
		this.volume = 1;
		this.muted = false;
		this.readyState = 4;
		this.networkState = 1;
		this.error = null;
		this.seekDelayMs = 0; // how long a seek takes before "seeked" fires
		this.seekEvents = true; // false: a seek never finishes
		this.loadsMetadata = true; // false: loadedmetadata never fires after src is set
		this.playError = null; // an error that play() rejects with
		this.seeks = 0;
		this.playCalls = 0;
		this.pauseCalls = 0;
		this._src = "";
		this._base = 0;
		this._startedAt = 0;
		this._running = false;
		this._latencyMs = 0; // the start latency that applies to the current run (taken when play() starts it)
		this._ended = null;
		this._ranges = [];
	}

	// Puts the playhead at `seconds`, running or not.
	setPosition(seconds, { playing = false } = {}) {
		this._base = seconds;
		this._startedAt = Date.now();
		this._running = playing;
		this.paused = !playing;
	}

	setBuffered(...ranges) {
		this._ranges = ranges;
	}

	get buffered() {
		const ranges = this._ranges;
		return { length: ranges.length, start: (i) => ranges[i][0], end: (i) => ranges[i][1] };
	}

	get currentTime() {
		if (!this._running) return this._base;
		const played = Math.max(0, (Date.now() - this._startedAt - this._latencyMs) / 1000);
		const at = this._base + played;
		return Number.isFinite(this.duration) ? Math.min(this.duration, at) : at;
	}

	set currentTime(seconds) {
		this.seeks++;
		this._base = seconds;
		this._startedAt = Date.now();
		if (this.seekEvents) setTimeout(() => this.dispatchEvent(new Event("seeked")), this.seekDelayMs);
	}

	get ended() {
		if (this._ended !== null) return this._ended;
		return this._running && this.currentTime >= this.duration;
	}

	set ended(value) {
		this._ended = value;
	}

	get src() {
		return this._src;
	}

	set src(url) {
		this._src = url;
		if (this.loadsMetadata) setTimeout(() => this.dispatchEvent(new Event("loadedmetadata")), 0);
	}

	getAttribute(name) {
		return name === "src" && this._src ? this._src : null;
	}

	removeAttribute(name) {
		if (name === "src") this._src = "";
	}

	load() {}

	play() {
		this.playCalls++;
		if (this.playError) return Promise.reject(this.playError);
		this.paused = false;
		if (!this._running) {
			this._running = true;
			this._startedAt = Date.now();
			this._latencyMs = this.startLatencyMs;
		}
		return Promise.resolve();
	}

	pause() {
		this.pauseCalls++;
		if (this._running) {
			this._base = this.currentTime;
			this._running = false;
		}
		this.paused = true;
	}
}

globalThis.Audio = FakeMedia;
