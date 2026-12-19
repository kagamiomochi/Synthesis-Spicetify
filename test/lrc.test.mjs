import assert from "node:assert/strict";
import { test } from "node:test";
import { lineIndexAt, parseLrc } from "../src/lyrics/lrc.js";

test("parses minutes, seconds and the fraction of a time tag", () => {
	assert.deepEqual(parseLrc("[00:12.34]Hello"), [{ time: 12.34, text: "Hello" }]);
	assert.deepEqual(parseLrc("[01:02.50]x"), [{ time: 62.5, text: "x" }]);
	assert.deepEqual(parseLrc("[100:00.00]long"), [{ time: 6000, text: "long" }]);
});

test("the fraction may have one to three digits, or be missing, or follow a colon", () => {
	assert.equal(parseLrc("[00:01.5]a")[0].time, 1.5);
	assert.equal(parseLrc("[00:01.50]a")[0].time, 1.5);
	assert.equal(parseLrc("[00:01.500]a")[0].time, 1.5);
	assert.equal(parseLrc("[00:01.05]a")[0].time, 1.05);
	assert.equal(parseLrc("[00:01]a")[0].time, 1);
	assert.equal(parseLrc("[00:01:50]a")[0].time, 1.5);
});

test("a line with several time tags becomes one entry per tag, sorted by time", () => {
	const lines = parseLrc("[00:30.00]second\n[00:10.00][00:50.00]chorus\n[00:20.00]middle");
	assert.deepEqual(lines, [
		{ time: 10, text: "chorus" },
		{ time: 20, text: "middle" },
		{ time: 30, text: "second" },
		{ time: 50, text: "chorus" },
	]);
});

test("metadata tags and blank lines are skipped, but an empty lyric line is kept", () => {
	const lines = parseLrc("[ar:Someone]\n[ti:Song]\n\n[00:05.00]\n[00:06.00]sing\nplain text without a tag");
	assert.deepEqual(lines, [
		{ time: 5, text: "" },
		{ time: 6, text: "sing" },
	]);
});

test("enhanced LRC word tags are removed from the text", () => {
	assert.equal(parseLrc("[00:01.00]<00:01.00>Hel<00:01.30>lo <00:01.60>world")[0].text, "Hello world");
});

test("CRLF line breaks and surrounding spaces are handled", () => {
	const lines = parseLrc("[00:01.00]  one  \r\n[00:02.00]two\r\n");
	assert.deepEqual(lines, [
		{ time: 1, text: "one" },
		{ time: 2, text: "two" },
	]);
});

test("a positive offset makes lyrics appear sooner, a negative one later, and times never go below zero", () => {
	assert.equal(parseLrc("[offset:500]\n[00:10.00]a")[0].time, 9.5);
	assert.equal(parseLrc("[offset:-1000]\n[00:10.00]a")[0].time, 11);
	assert.equal(parseLrc("[offset: 2000 ]\n[00:01.00]a")[0].time, 0);
});

test("nothing usable gives an empty list", () => {
	assert.deepEqual(parseLrc(""), []);
	assert.deepEqual(parseLrc(null), []);
	assert.deepEqual(parseLrc(undefined), []);
	assert.deepEqual(parseLrc("just some text"), []);
});

const lines = [{ time: 1 }, { time: 5 }, { time: 5 }, { time: 9 }];

test("lineIndexAt is -1 before the first line and for an empty list", () => {
	assert.equal(lineIndexAt(lines, 0), -1);
	assert.equal(lineIndexAt(lines, 0.99), -1);
	assert.equal(lineIndexAt([], 10), -1);
});

test("lineIndexAt returns the last line that has started", () => {
	assert.equal(lineIndexAt(lines, 1), 0, "a line is sung from exactly its time");
	assert.equal(lineIndexAt(lines, 4.9), 0);
	assert.equal(lineIndexAt(lines, 7), 2, "with equal times the later entry wins");
	assert.equal(lineIndexAt(lines, 9), 3);
	assert.equal(lineIndexAt(lines, 9999), 3);
});

test("lineIndexAt works on the output of parseLrc", () => {
	const parsed = parseLrc("[00:10.00]a\n[00:20.00]b\n[00:30.00]c");
	assert.equal(parsed[lineIndexAt(parsed, 25)].text, "b");
});
