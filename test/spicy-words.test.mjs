import assert from "node:assert/strict";
import { test } from "node:test";
// lyrics/spicy.js reaches into the playback state, which needs the browser stand-ins.
import "./helpers/browser.mjs";
import { splitLong, toTtml } from "../src/lyrics/spicy.js";

test("word lines become Word timing, with spaces only where the lyrics have them", () => {
	const lines = [
		{
			time: 1,
			text: "Hello world",
			words: [
				{ time: 1, end: 1.3, text: "Hel" },
				{ time: 1.3, end: 1.6, text: "lo " },
				{ time: 1.6, end: 2, text: "world" },
			],
		},
		{ time: 3, text: "" },
		{ time: 5, text: "A & B" },
	];
	const ttml = toTtml({ kind: "synced", lines }, 10, lines);
	assert.match(ttml, /itunes:timing="Word"/);
	assert.match(ttml, />Hel<\/span><span [^>]+>lo<\/span> <span [^>]+>world<\/span><\/p>/);
	assert.match(ttml, /<p begin="0:05.000" end="0:10.000"><span begin="0:05.000" end="0:10.000">A &amp; B<\/span><\/p>/);
});

test("a long syllable is cut into pieces that keep the text and the time span", () => {
	const text = "ありきたりな喜びきっと二人なら見つけられる";
	const pieces = splitLong({ time: 10, end: 14, text });
	assert.ok(pieces.length > 1);
	assert.equal(pieces.map((piece) => piece.text).join(""), text);
	assert.ok(pieces.every((piece) => [...piece.text].length <= 8));
	assert.equal(pieces[0].time, 10);
	assert.equal(pieces.at(-1).end, 14);
});
