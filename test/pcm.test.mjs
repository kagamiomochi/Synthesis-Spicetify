import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { advance, audio, resetPlayback, runtime } from "./helpers/playback.mjs";
import { createPcmSink } from "../src/playback/pcm.js";

// ---- a Web Audio that a test can drive: its clock only moves when the test says so ----

class FakeSource {
	constructor() {
		this.started = null; // { when, offset }
		this.stopped = false;
		this.buffer = null;
		this.onended = null;
	}
	connect() {}
	disconnect() {}
	start(when, offset = 0) {
		this.started = { when, offset };
	}
	stop() {
		this.stopped = true;
	}
}

class FakeContext {
	static createError = null; // thrown by the constructor
	static suspended = false; // new contexts start suspended (the autoplay policy)
	static resumeWorks = true; // resume() has an effect
	static resumeHangs = false; // resume() never settles
	constructor({ sampleRate }) {
		if (FakeContext.createError) throw FakeContext.createError;
		this.sampleRate = sampleRate;
		this.currentTime = 0;
		this.state = FakeContext.suspended ? "suspended" : "running";
		this.destination = {};
		this.sources = [];
		this.gainNode = null;
		FakeContext.last = this;
	}
	createGain() {
		this.gainNode = { gain: { value: 1 }, connect() {}, disconnect() {} };
		return this.gainNode;
	}
	createBuffer(channels, length, sampleRate) {
		const data = Array.from({ length: channels }, () => new Float32Array(length));
		return { length, sampleRate, numberOfChannels: channels, duration: length / sampleRate, getChannelData: (c) => data[c] };
	}
	createBufferSource() {
		const source = new FakeSource();
		this.sources.push(source);
		return source;
	}
	resume() {
		if (FakeContext.resumeHangs) return new Promise(() => {});
		if (FakeContext.resumeWorks) this.state = "running";
		return Promise.resolve();
	}
	close() {
		this.state = "closed";
		return Promise.resolve();
	}
	get live() {
		return this.sources.filter((source) => !source.stopped);
	}
}
globalThis.AudioContext = FakeContext;

// Every test gets a sample rate of its own, so that it also gets a context of its own (see getPcmContext).
let nextRate = 1000;
const near = (actual, expected, message, eps = 1e-6) => assert.ok(Math.abs(actual - expected) < eps, `${message ?? ""} (${actual} vs ${expected})`);

function setup() {
	const rate = ++nextRate;
	const events = { attached: 0, errors: [] };
	const sink = createPcmSink({ onAttached: () => events.attached++, onError: (error) => events.errors.push(error) });
	sink.start();
	const engine = runtime.player;
	// `seconds` of mono audio, all samples at half scale
	const block = (seconds, channels = 1, sampleRate = rate) => ({
		sampleRate,
		channels,
		pcm: new Int16Array(Math.round(seconds * sampleRate) * channels).fill(16384),
	});
	return { sink, engine, events, rate, block };
}

beforeEach(() => resetPlayback());
afterEach(() => {
	mock.timers.reset();
	FakeContext.createError = null;
	FakeContext.suspended = false;
	FakeContext.resumeWorks = true;
	FakeContext.resumeHangs = false;
	globalThis.AudioContext = FakeContext;
});

// ---- attaching and the data that arrives ----

test("starting the sink puts the engine in the place of the audio element", () => {
	const { sink, engine, events } = setup();
	assert.notEqual(engine, audio);
	assert.equal(events.attached, 1);
	assert.equal(engine.paused, true);
	assert.equal(engine.currentTime, 0);
	assert.equal(engine.buffered.length, 0, "nothing decoded yet");
	assert.ok(Number.isNaN(engine.duration));
	sink.start();
	assert.equal(runtime.player, engine, "starting twice keeps the engine");
	assert.equal(events.attached, 1);
	sink.dispose();
});

test("buffered is everything decoded so far, and the duration is only known when the stream is complete", () => {
	const { sink, engine, block } = setup();
	sink.append(block(2));
	sink.append(block(1.5));
	assert.equal(engine.buffered.length, 1);
	assert.equal(engine.buffered.start(0), 0);
	near(engine.buffered.end(0), 3.5, "decoded end");
	assert.ok(Number.isNaN(engine.duration), "more may come");
	assert.equal(sink.isComplete(), false);
	sink.end();
	near(engine.duration, 3.5, "duration");
	assert.equal(sink.isComplete(), true);
	assert.equal(sink.isBlocked(), false);
	sink.dispose();
});

test("interleaved samples are split into channels and scaled to -1..1", async () => {
	const { sink, engine } = setup();
	// two frames at 2 Hz: a whole second, so that there is something to play
	sink.append({ sampleRate: 2, channels: 2, pcm: Int16Array.of(16384, -16384, 8192, -8192) });
	await engine.play();
	const buffer = FakeContext.last.sources[0].buffer;
	assert.equal(buffer.numberOfChannels, 2);
	assert.deepEqual([...buffer.getChannelData(0)], [0.5, 0.25]);
	assert.deepEqual([...buffer.getChannelData(1)], [-0.5, -0.25]);
	sink.dispose();
});

// ---- playing ----

test("play() before any data waits for the first block", async () => {
	const { sink, engine, block } = setup();
	let started = false;
	const playing = engine.play().then(() => (started = true));
	await advance(0);
	assert.equal(started, false);
	assert.equal(engine.paused, false, "play was asked for");
	sink.append(block(2));
	await playing;
	assert.equal(FakeContext.last.live.length, 1, "playing from the start");
	sink.dispose();
});

test("blocks are laid end to end on the context clock, a little after now", async () => {
	const { sink, engine, block } = setup();
	sink.append(block(1));
	sink.append(block(1));
	sink.append(block(1));
	const ctx = FakeContext.last;
	ctx.currentTime = 5;
	await engine.play();
	const starts = ctx.live.map((source) => source.started);
	assert.equal(starts.length, 3);
	starts.forEach((start, i) => {
		near(start.when, 5.03 + i, `block ${i}`);
		near(start.offset, 0, `offset ${i}`);
	});
	sink.dispose();
});

test("the position follows the context clock and is held by the data that has arrived", async () => {
	const { sink, engine, block } = setup();
	sink.append(block(3));
	const ctx = FakeContext.last;
	ctx.currentTime = 5;
	await engine.play(); // track time 0 is at 5.03 on the context clock
	ctx.currentTime = 6.53;
	near(engine.currentTime, 1.5, "after 1.5 s");
	ctx.currentTime = 4;
	assert.equal(engine.currentTime, 0, "never before the start");
	ctx.currentTime = 20;
	near(engine.currentTime, 3, "never past the decoded end");
	sink.dispose();
});

test("pause keeps the position and stops the sound, play goes on from there", async () => {
	const { sink, engine, block } = setup();
	for (let i = 0; i < 3; i++) sink.append(block(1));
	const ctx = FakeContext.last;
	await engine.play();
	ctx.currentTime = 1.53; // 1.5 s into the track (it started at 0.03)
	engine.pause();
	assert.equal(engine.paused, true);
	assert.equal(ctx.live.length, 0, "everything scheduled was stopped");
	ctx.currentTime = 10;
	near(engine.currentTime, 1.5, "the position does not move while paused");

	await engine.play();
	const [first] = ctx.live;
	near(first.started.offset, 0.5, "starts inside the second block");
	near(first.started.when, 10.03, "a little after now");
	sink.dispose();
});

test("a seek while playing starts again from the new position", async () => {
	const { sink, engine, block } = setup();
	for (let i = 0; i < 4; i++) sink.append(block(1));
	const ctx = FakeContext.last;
	await engine.play();
	const before = [...ctx.live];
	ctx.currentTime = 1;
	engine.currentTime = 2.25;
	assert.ok(before.every((source) => source.stopped), "the old schedule is gone");
	const [first, second] = ctx.live;
	near(first.started.offset, 0.25, "a quarter into the third block");
	near(second.started.offset, 0, "then the fourth, whole");
	near(engine.currentTime, 2.25, "position", 0.01);
	sink.dispose();
});

test("a seek while paused only moves the position, within what has been decoded", () => {
	const { sink, engine, block } = setup();
	sink.append(block(4));
	engine.currentTime = 2;
	assert.equal(engine.currentTime, 2);
	engine.currentTime = 99;
	near(engine.currentTime, 4, "clamped to the decoded end");
	engine.currentTime = -5;
	assert.equal(engine.currentTime, 0);
	engine.currentTime = NaN;
	assert.equal(engine.currentTime, 0);
	assert.equal(FakeContext.last.sources.length, 0, "nothing was started");
	sink.dispose();
});

test("only eight seconds ahead are handed to the audio graph, and the timer hands over more as the playhead advances", async () => {
	const { sink, engine, block } = setup();
	for (let i = 0; i < 20; i++) sink.append(block(1));
	const ctx = FakeContext.last;
	await engine.play();
	assert.equal(ctx.live.length, 8, "blocks 0..7 (the one at 8.03 is just out of reach)");
	ctx.currentTime = 4;
	await advance(200); // the timer ticks
	assert.equal(ctx.live.length, 12, "up to 4 + 8 seconds");
	sink.dispose();
});

test("a block that ends hands over the next ones without waiting for the timer", async () => {
	const { sink, engine, block } = setup();
	for (let i = 0; i < 20; i++) sink.append(block(1));
	const ctx = FakeContext.last;
	await engine.play();
	ctx.currentTime = 1;
	ctx.live[0].onended();
	assert.equal(ctx.live.length, 9, "the ninth block (at 8.03) is now within 8 seconds");
	sink.dispose();
});

test("a page that was too busy to hand blocks over in time starts again where the playhead is", async () => {
	const { sink, engine, block } = setup();
	for (let i = 0; i < 20; i++) sink.append(block(1));
	const ctx = FakeContext.last;
	await engine.play();
	const old = [...ctx.live];
	ctx.currentTime = 12; // the page froze for 12 seconds
	await advance(200);
	assert.ok(old.every((source) => source.stopped));
	near(engine.currentTime, 11.97, "the playhead", 0.05);
	const [first] = ctx.live;
	near(first.started.offset, 0.97, "inside the twelfth block", 0.05);
	sink.dispose();
});

// ---- running dry and the end ----

test("when the decoder falls behind, playback waits where the data ends and goes on when more arrives", async () => {
	const { sink, engine, block } = setup();
	sink.append(block(3));
	const ctx = FakeContext.last;
	await engine.play();
	ctx.currentTime = 4; // the playhead is past the data
	await advance(200);
	assert.equal(ctx.live.length, 0, "nothing is left to play");
	assert.equal(engine.ended, false, "this is not the end: more is coming");
	assert.equal(engine.paused, false, "play is still wanted");
	near(engine.currentTime, 3, "waiting at the end of the data");

	sink.append(block(2));
	const [first] = ctx.live;
	assert.ok(first, "the new block plays at once");
	near(first.started.offset, 0, "from its start");
	near(first.started.when, 4.03);
	sink.dispose();
});

test("the end of a complete stream ends the playback", async () => {
	const { sink, engine, block } = setup();
	sink.append(block(2));
	sink.end();
	const ctx = FakeContext.last;
	await engine.play();
	assert.equal(engine.ended, false);
	ctx.currentTime = 2.1;
	await advance(200);
	assert.equal(engine.ended, true);
	assert.equal(engine.paused, true);
	near(engine.currentTime, 2, "at the end");
	assert.equal(ctx.live.length, 0);
	sink.dispose();
});

test("when the stream completes while playback waits for data, it ends", async () => {
	const { sink, engine, block } = setup();
	sink.append(block(2));
	const ctx = FakeContext.last;
	await engine.play();
	ctx.currentTime = 3;
	await advance(200); // dry
	assert.equal(engine.ended, false);
	sink.end();
	assert.equal(engine.ended, true);
	sink.dispose();
});

test("seeking to the end of a complete stream ends it, and play() after the end starts over", async () => {
	const { sink, engine, block } = setup();
	sink.append(block(2));
	sink.end();
	await engine.play();
	engine.currentTime = 2;
	assert.equal(engine.ended, true);
	assert.equal(engine.paused, true);

	await engine.play();
	assert.equal(engine.ended, false);
	near(engine.currentTime, 0, "like an audio element that has ended");
	assert.equal(FakeContext.last.live.length, 1);
	sink.dispose();
});

test("a seek clears the ended state", async () => {
	const { sink, engine, block } = setup();
	sink.append(block(2));
	sink.end();
	await engine.play();
	engine.currentTime = 2;
	assert.equal(engine.ended, true);
	engine.currentTime = 1;
	assert.equal(engine.ended, false);
	sink.dispose();
});

// ---- volume ----

test("volume and mute reach the gain node, also when they were set before the first block", () => {
	const { sink, engine, block } = setup();
	engine.volume = 0.4;
	sink.append(block(1));
	const gain = FakeContext.last.gainNode.gain;
	assert.equal(gain.value, 0.4);
	engine.muted = true;
	assert.equal(gain.value, 0);
	engine.muted = false;
	assert.equal(gain.value, 0.4);
	engine.volume = 0.9;
	assert.equal(gain.value, 0.9);
	assert.equal(engine.volume, 0.9);
	assert.equal(engine.muted, false);
	sink.dispose();
});

// ---- things that go wrong ----

test("a stream that changes its format is a failure, and later blocks are ignored", () => {
	for (const changed of [(rate) => ({ sampleRate: rate + 1, channels: 1 }), (rate) => ({ sampleRate: rate, channels: 2 })]) {
		const { sink, engine, events, rate, block } = setup();
		sink.append(block(1));
		sink.append({ ...changed(rate), pcm: new Int16Array(rate * 2) });
		assert.equal(events.errors.length, 1);
		assert.match(events.errors[0].message, /changes its format/);
		sink.append(block(1));
		near(engine.buffered.end(0), 1, "the block after the failure was not taken");
		sink.dispose();
	}
});

test("without Web Audio the stream is reported as unsupported, so that the whole file is used", () => {
	delete globalThis.AudioContext;
	const { sink, events } = setup();
	assert.equal(events.attached, 0);
	assert.equal(events.errors.length, 1);
	assert.equal(events.errors[0].streamUnsupported, true);
	assert.equal(runtime.player, audio, "the audio element stays the player");
	sink.append({ sampleRate: 1, channels: 1, pcm: new Int16Array(1) });
	sink.end();
	assert.equal(events.errors.length, 1, "nothing more happens");
});

test("a context that cannot be made is reported as unsupported too", () => {
	const { sink, events, block } = setup();
	FakeContext.createError = new Error("too many contexts");
	sink.append(block(1));
	assert.equal(events.errors.length, 1);
	assert.equal(events.errors[0].streamUnsupported, true);
});

test("a suspended context is resumed when playing starts", async () => {
	FakeContext.suspended = true;
	const { sink, engine, block } = setup();
	sink.append(block(1));
	assert.equal(FakeContext.last.state, "suspended");
	await engine.play();
	assert.equal(FakeContext.last.state, "running");
	assert.equal(FakeContext.last.live.length, 1);
	sink.dispose();
});

test("a context that does not start because of the autoplay policy rejects play() as unsupported", async () => {
	FakeContext.suspended = true;
	FakeContext.resumeWorks = false;
	const { sink, engine, block } = setup();
	sink.append(block(1));
	await assert.rejects(engine.play(), (error) => error.streamUnsupported === true && /did not start/.test(error.message));
	sink.dispose();
});

test("a context whose resume() never answers is given 2.5 seconds", async () => {
	FakeContext.suspended = true;
	FakeContext.resumeHangs = true;
	const { sink, engine, block } = setup();
	sink.append(block(1));
	const playing = engine.play();
	const result = assert.rejects(playing, (error) => error.streamUnsupported === true);
	await advance(2400);
	let settled = false;
	playing.catch(() => (settled = true));
	await advance(0);
	assert.equal(settled, false, "not yet");
	await advance(200);
	await result;
	sink.dispose();
});

test("dispose stops the sound and rejects a play() that is still waiting for data", async () => {
	const { sink, engine, block } = setup();
	const waiting = engine.play();
	const rejected = assert.rejects(waiting, { name: "AbortError" });
	sink.dispose();
	await rejected;

	const other = setup();
	other.sink.append(other.block(2));
	await other.engine.play();
	const ctx = FakeContext.last;
	other.sink.dispose();
	assert.equal(ctx.live.length, 0);
	await assert.rejects(other.engine.play(), { name: "AbortError" });
	other.sink.append(other.block(1));
	near(other.engine.buffered.end(0), 2, "nothing is taken after dispose");
});
