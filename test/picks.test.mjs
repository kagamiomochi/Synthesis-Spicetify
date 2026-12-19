import assert from "node:assert/strict";
import { test } from "node:test";
import "./helpers/browser.mjs";
import { waitBeforeRefresh } from "../src/home/picks.js";

const BUILT = 1_000_000;

test("nothing is waited for before the first build has finished", () => {
	assert.equal(waitBeforeRefresh(0, BUILT), 0);
});

test("after a build the wait shrinks to nothing within 30 seconds", () => {
	assert.equal(waitBeforeRefresh(BUILT, BUILT), 30_000);
	assert.equal(waitBeforeRefresh(BUILT, BUILT + 10_000), 20_000);
	assert.equal(waitBeforeRefresh(BUILT, BUILT + 30_000), 0);
	assert.equal(waitBeforeRefresh(BUILT, BUILT + 60_000), 0);
});

test("a clock that went back does not lock Refresh", () => {
	assert.equal(waitBeforeRefresh(BUILT, BUILT - 5_000), 0);
});
