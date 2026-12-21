import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { mock } from "node:test";
import { FakeMedia, resetPlayback, runClock } from "./helpers/playback.mjs";
import { alignSecondElement, once } from "../src/playback/align.js";

// The main audio plays from 10 s. The second element starts `latencyMs` after play() (what the estimate is about).
function setup({ latencyMs = 60, duration = 60 } = {}) {
	const main = new FakeMedia();
	main.duration = duration;
	main.setPosition(10, { playing: true });
	const el = new FakeMedia();
	el.duration = duration;
	el.startLatencyMs = latencyMs;
	return { main, el };
}
const never = () => false;

beforeEach(() => resetPlayback());
afterEach(() => mock.timers.reset());

test("once resolves true when the event fires and false when the time runs out", async () => {
	const el = new FakeMedia();
	const fired = once(el, "seeked", 500);
	el.dispatchEvent(new Event("seeked"));
	assert.equal(await fired, true);

	const timedOut = once(el, "seeked", 500);
	assert.equal(await runClock(timedOut, 10), false);
	// a late event after the timeout changes nothing
	el.dispatchEvent(new Event("seeked"));
});

test("a second element whose start latency matches the estimate is aligned with the main audio", async () => {
	const { main, el } = setup({ latencyMs: 60 });
	const latency = { s: 0.06 };
	const offset = await runClock(alignSecondElement(main, el, { isStale: never, latency }));
	assert.ok(offset !== null);
	assert.ok(Math.abs(offset) <= 0.015, `offset ${offset}`);
	assert.equal(el.paused, false);
	assert.equal(el.seeks, 1, "no second try was needed");
	assert.ok(Math.abs(latency.s - 0.06) < 0.015, "the estimate stays where it was");
});

test("a wrong latency estimate is measured and corrected by the next try", async () => {
	const { main, el } = setup({ latencyMs: 60 });
	const latency = { s: 0.2 }; // too long: the element starts 140 ms early
	const offset = await runClock(alignSecondElement(main, el, { isStale: never, latency }));
	assert.ok(offset !== null && Math.abs(offset) <= 0.015, `offset ${offset}`);
	assert.equal(el.seeks, 2, "the first try was off, the second one was right");
	assert.ok(Math.abs(latency.s - 0.06) < 0.01, `learned ${latency.s}`);
});

test("a slow seek makes the lead longer instead of starting late", async () => {
	const { main, el } = setup({ latencyMs: 60 });
	el.seekDelayMs = 500; // longer than the first lead of 0.35 s
	const offset = await runClock(alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } }));
	assert.ok(offset !== null && Math.abs(offset) <= 0.015, `offset ${offset}`);
	assert.equal(el.seeks, 2);
	const target = el.currentTime;
	assert.ok(target > main.currentTime - 0.05, "the second element did not fall behind");
});

test("the main audio is never touched", async () => {
	const { main, el } = setup();
	await runClock(alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } }));
	assert.equal(main.seeks, 0);
	assert.equal(main.pauseCalls, 0);
	assert.equal(main.paused, false);
});

test("null when the track has too little left for the alignment", async () => {
	const { main, el } = setup({ duration: 10.5 }); // 0.5 s left, 0.8 s are needed
	const offset = await runClock(alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } }));
	assert.equal(offset, null);
	assert.equal(el.seeks, 0);
});

test("null when the seek never finishes", async () => {
	const { main, el } = setup();
	el.seekEvents = false;
	const offset = await runClock(alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } }), 5);
	assert.equal(offset, null);
	assert.equal(el.playCalls, 0);
});

test("null when the request went stale during the seek", async () => {
	const { main, el } = setup();
	const offset = await runClock(alignSecondElement(main, el, { isStale: () => el.seeks > 0, latency: { s: 0.06 } }));
	assert.equal(offset, null);
	assert.equal(el.playCalls, 0, "the element was not even started");
});

test("null when play() is refused", async () => {
	const { main, el } = setup();
	el.playError = new DOMException("blocked", "NotAllowedError");
	const offset = await runClock(alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } }));
	assert.equal(offset, null);
});

test("null when the main audio stops while the second element settles", async () => {
	const { main, el } = setup();
	// the second element starts about 290 ms after the seek and is measured 120 ms later
	el.addEventListener("seeked", () => setTimeout(() => main.pause(), 350));
	const offset = await runClock(alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } }));
	assert.equal(offset, null);
});

test("gives up after three tries when the latency keeps changing, leaving the element paused", async () => {
	const { main, el } = setup();
	// Every start is quicker or slower than the one before (all within the 120 ms the offset is measured after), so
	// the estimate learned from one try is wrong for the next.
	const latencies = [20, 90, 20];
	let seen = 0;
	el.addEventListener("seeked", () => (el.startLatencyMs = latencies[seen++]));
	const offset = await runClock(alignSecondElement(main, el, { isStale: never, latency: { s: 0.06 } }));
	assert.equal(offset, null);
	assert.equal(el.seeks, 3);
	assert.equal(el.paused, true);
	assert.equal(main.paused, false, "the main audio was left alone");
});
