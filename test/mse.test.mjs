import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { audio, resetPlayback } from "./helpers/playback.mjs";
import { createMseSink } from "../src/playback/mse.js";

// ---- a MediaSource that a test drives by hand: it opens when told to, and an append takes until finish() ----

class FakeSourceBuffer extends EventTarget {
	constructor() {
		super();
		this.mode = "segments";
		this.updating = false;
		this.appended = []; // the chunks the browser was given
		this.quotaFull = false; // appendBuffer refuses for lack of space
		this.appendError = null; // appendBuffer throws this
	}
	appendBuffer(chunk) {
		if (this.appendError) throw this.appendError;
		if (this.quotaFull) throw new DOMException("the buffer is full", "QuotaExceededError");
		if (this.updating) throw new DOMException("still updating", "InvalidStateError");
		this.appended.push(chunk);
		this.updating = true;
	}
	finish() {
		this.updating = false;
		this.dispatchEvent(new Event("updateend"));
	}
}

class FakeMediaSource extends EventTarget {
	static supported = true;
	static last = null;
	static isTypeSupported() {
		return FakeMediaSource.supported;
	}
	constructor() {
		super();
		FakeMediaSource.last = this;
		this.readyState = "closed";
		this.buffer = null;
		this.buffersMade = 0;
		this.endCalls = 0;
		this.addError = null;
		this.endError = null;
		this.durationError = null;
		this._duration = NaN;
	}
	get duration() {
		return this._duration;
	}
	set duration(value) {
		if (this.durationError) throw this.durationError;
		this._duration = value;
	}
	open() {
		this.readyState = "open";
		this.dispatchEvent(new Event("sourceopen"));
	}
	addSourceBuffer(mime) {
		if (this.addError) throw this.addError;
		this.buffersMade++;
		this.mime = mime;
		this.buffer = new FakeSourceBuffer();
		return this.buffer;
	}
	endOfStream() {
		this.endCalls++;
		if (this.endError) throw this.endError;
		this.readyState = "ended";
	}
}

const MIME = 'audio/webm; codecs="opus"';
const KB = 1024;
const chunk = (bytes) => new Uint8Array(bytes);
const originalCreate = URL.createObjectURL;
const originalRevoke = URL.revokeObjectURL;
let revoked;

function setup({ expectedSec = 0 } = {}) {
	const events = { attached: 0, blocked: 0, errors: [] };
	const sink = createMseSink({
		expectedSec,
		onAttached: () => events.attached++,
		onError: (error) => events.errors.push(error),
		onBlocked: () => events.blocked++,
	});
	return {
		sink,
		events,
		get ms() {
			return FakeMediaSource.last;
		},
		get sb() {
			return FakeMediaSource.last.buffer;
		},
	};
}

// A sink that is started and whose MediaSource has opened.
function open(options) {
	const s = setup(options);
	s.sink.start(MIME);
	s.ms.open();
	return s;
}

beforeEach(() => {
	resetPlayback({ timers: [] });
	audio.loadsMetadata = false;
	FakeMediaSource.supported = true;
	FakeMediaSource.last = null;
	globalThis.MediaSource = FakeMediaSource;
	revoked = [];
	URL.createObjectURL = () => "blob:fake-media-source";
	URL.revokeObjectURL = (url) => revoked.push(url);
});
afterEach(() => {
	URL.createObjectURL = originalCreate;
	URL.revokeObjectURL = originalRevoke;
	delete globalThis.MediaSource;
});

// ---- starting ----

test("start attaches a MediaSource to the audio element and makes the source buffer when it opens", () => {
	const s = setup();
	s.sink.start(MIME);
	assert.equal(audio.src, "blob:fake-media-source");
	assert.equal(s.events.attached, 1);
	assert.equal(s.ms.buffer, null, "the buffer needs an open MediaSource");
	s.ms.open();
	assert.equal(s.ms.buffersMade, 1);
	assert.equal(s.ms.mime, MIME);
});

test("starting twice makes only one MediaSource", () => {
	const { sink, events } = setup();
	sink.start(MIME);
	const first = FakeMediaSource.last;
	sink.start(MIME);
	assert.equal(FakeMediaSource.last, first);
	assert.equal(events.attached, 1);
});

test("a MediaSource that opens again after endOfStream does not get a second buffer", () => {
	const { sink, ms } = open();
	sink.append(chunk(10));
	ms.open();
	ms.open();
	assert.equal(ms.buffersMade, 1);
});

test("a format the browser cannot play is reported as unsupported, so that the whole file is used", () => {
	FakeMediaSource.supported = false;
	const { sink, events } = setup();
	sink.start(MIME);
	assert.equal(events.attached, 0);
	assert.equal(events.errors.length, 1);
	assert.equal(events.errors[0].streamUnsupported, true);
	assert.match(events.errors[0].message, /does not support/);
	assert.equal(audio.src, "", "the element was not touched");
	sink.append(chunk(10));
	sink.end();
	assert.equal(events.errors.length, 1, "nothing more happens");
});

test("a browser without MediaSource is reported as unsupported too", () => {
	delete globalThis.MediaSource;
	const { sink, events } = setup();
	sink.start(MIME);
	assert.equal(events.errors.length, 1);
	assert.equal(events.errors[0].streamUnsupported, true);
});

test("a source buffer that cannot be made is a failure", () => {
	const s = setup();
	s.sink.start(MIME);
	s.ms.addError = new DOMException("bad codec", "NotSupportedError");
	s.ms.open();
	assert.equal(s.events.errors.length, 1);
	assert.equal(s.events.errors[0].name, "NotSupportedError");
	assert.notEqual(s.events.errors[0].streamUnsupported, true);
});

// ---- appending ----

test("chunks that arrive before the buffer exists are appended once it does, merged into one", () => {
	const s = setup();
	s.sink.start(MIME);
	s.sink.append(chunk(100));
	s.sink.append(chunk(200));
	s.sink.append(chunk(300));
	assert.equal(s.ms.buffer, null);
	s.ms.open();
	assert.equal(s.sb.appended.length, 1);
	assert.equal(s.sb.appended[0].byteLength, 600);
});

test("a chunk is appended in the order it arrived and its bytes are kept", () => {
	const { sink, sb } = open();
	sink.append(Uint8Array.of(1, 2));
	sink.append(Uint8Array.of(3));
	assert.deepEqual([...sb.appended[0]], [1, 2], "the second chunk waits: the buffer is busy");
	sb.finish();
	assert.deepEqual([...sb.appended[1]], [3]);
});

test("nothing is appended while the buffer is updating, and the rest goes on after updateend", () => {
	const { sink, sb } = open();
	sink.append(chunk(10));
	sink.append(chunk(20));
	sink.append(chunk(30));
	assert.equal(sb.appended.length, 1);
	sb.finish();
	assert.equal(sb.appended.length, 2);
	assert.equal(sb.appended[1].byteLength, 50, "what had piled up is merged");
	sb.finish();
});

test("merging stops once 512 KB are reached", () => {
	const { sink, sb } = open();
	sink.append(chunk(1)); // goes at once, so that the next three pile up
	sink.append(chunk(300 * KB));
	sink.append(chunk(300 * KB));
	sink.append(chunk(300 * KB));
	sb.finish();
	assert.equal(sb.appended[1].byteLength, 600 * KB, "two chunks: the third would pass the limit");
	sb.finish();
	assert.equal(sb.appended[2].byteLength, 300 * KB);
});

// ---- the end ----

test("the stream is closed after the last append has finished", () => {
	const { sink, sb, ms } = open();
	sink.append(chunk(10));
	sink.end();
	assert.equal(ms.endCalls, 0, "the last append is still running");
	assert.equal(sink.isComplete(), false);
	sb.finish();
	assert.equal(ms.endCalls, 1);
	assert.equal(ms.readyState, "ended");
	assert.equal(sink.isComplete(), true);
});

test("the stream is not complete while chunks are left or end() has not come", () => {
	const { sink, sb } = open();
	assert.equal(sink.isComplete(), false, "nothing yet");
	sink.append(chunk(10));
	sink.append(chunk(10));
	sb.finish();
	assert.equal(sink.isComplete(), false, "end() has not been called");
	sink.end();
	assert.equal(sink.isComplete(), false, "one chunk is still being appended");
	sb.finish();
	assert.equal(sink.isComplete(), true);
});

test("end() with nothing left closes the stream at once", () => {
	const { sink, ms } = open();
	sink.end();
	assert.equal(ms.endCalls, 1);
	assert.equal(sink.isComplete(), true);
});

test("a refused endOfStream is not a failure of the sink", () => {
	const { sink, events, ms } = open();
	ms.endError = new DOMException("not now", "InvalidStateError");
	sink.end();
	assert.equal(ms.endCalls, 1);
	assert.deepEqual(events.errors, []);
});

// ---- a full buffer ----

test("a full buffer keeps the chunk, reports it once and takes it again when poked after room was made", () => {
	const { sink, events, sb } = open();
	sb.quotaFull = true;
	sink.append(chunk(100));
	assert.equal(sink.isBlocked(), true);
	assert.equal(events.blocked, 1);
	assert.deepEqual(events.errors, [], "a full buffer is not an error");

	sink.poke();
	sink.poke();
	assert.equal(events.blocked, 1, "still full: it is not reported again");
	assert.equal(sb.appended.length, 0);

	sb.quotaFull = false; // playback advanced and the browser dropped what was played
	sink.poke();
	assert.equal(sb.appended.length, 1);
	assert.equal(sb.appended[0].byteLength, 100, "the very chunk that was refused");
	assert.equal(sink.isBlocked(), false);
});

test("a chunk that arrives while the buffer is full queues up behind the refused one", () => {
	const { sink, sb } = open();
	sb.quotaFull = true;
	sink.append(Uint8Array.of(1));
	sink.append(Uint8Array.of(2));
	sb.quotaFull = false;
	sink.poke();
	assert.deepEqual([...sb.appended[0]], [1]);
	sb.finish();
	assert.deepEqual([...sb.appended[1]], [2]);
});

test("a stream is not complete while a refused chunk is waiting", () => {
	const { sink, sb } = open();
	sb.quotaFull = true;
	sink.append(chunk(10));
	sink.end();
	assert.equal(sink.isComplete(), false);
	sb.quotaFull = false;
	sink.poke();
	sb.finish();
	assert.equal(sink.isComplete(), true);
});

test("poke does nothing when the buffer is not full", () => {
	const { sink, sb } = open();
	sink.append(chunk(10));
	sink.poke();
	assert.equal(sb.appended.length, 1);
});

// ---- the length of the track ----

test("the known length is set when the container reports none", () => {
	const { sink, sb, ms } = open({ expectedSec: 200 });
	sink.append(chunk(10));
	sb.finish();
	assert.equal(ms.duration, 200);
});

test("a duration that is already long enough is left alone, a shorter one is raised", () => {
	const { sink, sb, ms } = open({ expectedSec: 200 });
	ms._duration = 250;
	sink.append(chunk(10));
	sb.finish();
	assert.equal(ms.duration, 250);
	ms._duration = 120;
	sink.append(chunk(10));
	sb.finish();
	assert.equal(ms.duration, 200);
});

test("without a known length the duration is not touched, and a refusal to set it is ignored", () => {
	const none = open({ expectedSec: 0 });
	none.sink.append(chunk(10));
	none.sb.finish();
	assert.ok(Number.isNaN(none.ms.duration));

	const refusing = open({ expectedSec: 200 });
	refusing.ms.durationError = new DOMException("not allowed", "InvalidStateError");
	refusing.sink.append(chunk(10));
	refusing.sb.finish();
	assert.deepEqual(refusing.events.errors, []);
});

// ---- failures and the end of life ----

test("an append that throws is a failure; what is queued is dropped and later chunks are ignored", () => {
	const { sink, events, sb } = open();
	sb.appendError = new DOMException("bad data", "SyntaxError");
	sink.append(chunk(10));
	assert.equal(events.errors.length, 1);
	assert.equal(events.errors[0].name, "SyntaxError");
	sb.appendError = null;
	sink.append(chunk(10));
	sink.end();
	assert.equal(sb.appended.length, 0);
	assert.equal(events.errors.length, 1);
});

test("an error event of the source buffer is a failure", () => {
	const { events, sb } = open();
	sb.dispatchEvent(new Event("error"));
	assert.equal(events.errors.length, 1);
	assert.match(events.errors[0].message, /SourceBuffer error/);
});

test("dispose releases the object URL and ignores everything that comes after", () => {
	const { sink, sb } = open();
	sink.append(chunk(10));
	sb.finish();
	sink.dispose();
	assert.deepEqual(revoked, ["blob:fake-media-source"]);
	sink.append(chunk(10));
	sink.end();
	assert.equal(sb.appended.length, 1);
});

test("dispose before start has nothing to release", () => {
	const { sink } = setup();
	sink.dispose();
	assert.deepEqual(revoked, []);
	sink.start(MIME);
	assert.equal(FakeMediaSource.last, null, "a disposed sink does not start");
});

test("an updateend that arrives after dispose does not append", () => {
	const { sink, sb } = open();
	sink.append(chunk(10));
	sink.append(chunk(10));
	sink.dispose();
	sb.finish();
	assert.equal(sb.appended.length, 1);
});
