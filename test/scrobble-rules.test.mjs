import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_NEEDED_SEC, MAX_TICK_SEC, isRepeatJump, isTooShort, neededSeconds, tickSeconds } from "../src/scrobble/rules.js";

test("a track counts after half its length", () => {
	assert.equal(neededSeconds(100), 50);
	assert.equal(neededSeconds(31), 15.5);
});

test("a long track counts after 4 minutes, whatever its length", () => {
	assert.equal(neededSeconds(480), MAX_NEEDED_SEC);
	assert.equal(neededSeconds(481), MAX_NEEDED_SEC);
	assert.equal(neededSeconds(3600), MAX_NEEDED_SEC);
});

test("a track of unknown length needs 4 minutes", () => {
	assert.equal(neededSeconds(0), MAX_NEEDED_SEC);
	assert.equal(neededSeconds(-1), MAX_NEEDED_SEC);
	assert.equal(neededSeconds(NaN), MAX_NEEDED_SEC);
});

test("only a track of known length under 30 seconds is too short", () => {
	assert.equal(isTooShort(29.9), true);
	assert.equal(isTooShort(30), false);
	assert.equal(isTooShort(0), false); // unknown length: reported
});

test("a late tick counts for at most 5 seconds, a normal one for what passed", () => {
	assert.equal(tickSeconds(1000), 1);
	assert.equal(tickSeconds(MAX_TICK_SEC * 1000), MAX_TICK_SEC);
	assert.equal(tickSeconds(60_000), MAX_TICK_SEC);
	assert.equal(tickSeconds(-50), 0);
});

test("a position that jumps back to the start is a repeat", () => {
	assert.equal(isRepeatJump(200, 1), true);
	assert.equal(isRepeatJump(30, 0), true);
});

test("seeking back is a repeat only when it lands near the start and goes back far enough", () => {
	assert.equal(isRepeatJump(200, 100), false); // a seek into the middle
	assert.equal(isRepeatJump(12, 5), false); // went back only 7 seconds
	assert.equal(isRepeatJump(15, 10), false); // landed at 10 seconds, not before
	assert.equal(isRepeatJump(50, 51), false); // normal playback
});
