import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSpotify } from "../src/spotify-check.js";
import { SCROLL_SELECTORS, findScrollNode } from "../src/spotify-ui.js";
import { waitForPlayer, waitForQueue } from "../src/handoff/wait.js";

const docWith = (...selectors) => ({ querySelector: (selector) => (selectors.includes(selector) ? { selector } : null) });

test("missing APIs and elements are reported, and screen-dependent ones are not failures", () => {
	const lines = [];
	checkSpotify((text) => lines.push(text), { spicetify: { Platform: { PlayerAPI: { addToQueue() {} } } }, doc: docWith() });
	assert.ok(lines.includes("[NG] LocalFilesAPI (not found)"));
	assert.ok(lines.includes("[NG] PlayerAPI (missing: insertIntoQueue, removeFromQueue)"));
	assert.ok(lines.includes("[NG] scroll area (not found)"));
	assert.ok(lines.some((text) => text.startsWith("[--] home shelf")));
});

test("the scroll area is found by the fallback selector", () => {
	assert.equal(findScrollNode(docWith(SCROLL_SELECTORS[1])).selector, SCROLL_SELECTORS[1]);
	assert.equal(findScrollNode(docWith()), null);
});

test("a wait succeeds at its deadline when the state holds but no event arrived", async () => {
	globalThis.Spicetify = { Player: { addEventListener() {}, removeEventListener() {} }, Platform: {} };
	for (const wait of [waitForQueue, waitForPlayer]) {
		let ready = false;
		setTimeout(() => (ready = true), 5);
		assert.equal(await wait(() => ready, 30), true);
	}
	delete globalThis.Spicetify;
});
