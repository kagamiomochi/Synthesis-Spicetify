import assert from "node:assert/strict";
import { test } from "node:test";
// lyrics/lyricsfile.js reaches into the translated strings, which need the browser stand-ins.
import "./helpers/browser.mjs";
import { toWordLines } from "../src/lyrics/lyricsfile.js";

const doc = (lines, metadata = {}) => ({ version: "1.0", metadata, lines });
const line = {
	text: "Stay here",
	start_ms: 1000,
	end_ms: 3000,
	words: [
		{ text: "Stay ", start_ms: 1000 },
		{ text: "here", start_ms: 2000 },
	],
};

test("words are converted to seconds and a missing end is filled in", () => {
	assert.deepEqual(toWordLines(doc([line])), [
		{
			time: 1,
			text: "Stay here",
			words: [
				{ time: 1, end: 2, text: "Stay " },
				{ time: 2, end: 3, text: "here" },
			],
		},
	]);
});

test("a long silence after a line becomes an empty line", () => {
	const lines = toWordLines(doc([line, { text: "Later", start_ms: 20000 }]));
	assert.deepEqual(lines[1], { time: 3, text: "" });
	assert.equal(lines[2].words, undefined);
});

test("words that do not spell out the line are not used", () => {
	assert.equal(toWordLines(doc([{ ...line, text: "Something else" }])), null);
});

test("unknown versions, offsets and line-only files are not used", () => {
	assert.equal(toWordLines({ ...doc([line]), version: "2.0" }), null);
	assert.equal(toWordLines(doc([line], { offset_ms: 500 })), null);
	assert.equal(toWordLines(doc([{ text: "Stay", start_ms: 0 }])), null);
	assert.equal(toWordLines(null), null);
});

test("a file with only one word per line is left to line timing", () => {
	const only = { text: "Stay here", start_ms: 1000, words: [{ text: "Stay here", start_ms: 1000 }] };
	assert.equal(toWordLines(doc([only])), null);
});
