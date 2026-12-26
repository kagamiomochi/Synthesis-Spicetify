import assert from "node:assert/strict";
import { test } from "node:test";
// lyrics/lrclib.js reaches into the playback state, which needs the browser stand-ins.
import "./helpers/browser.mjs";
import { pickBest } from "../src/lyrics/lrclib.js";

// The shape of an LRCLIB search result that pickBest sees (the fields it reads).
const romaji = { id: 1, duration: 225, syncedLyrics: "[00:00.33] Omoidasu no wa kimi no uta", plainLyrics: "Omoidasu no wa kimi no uta" };
const japanese = { id: 2, duration: 225, syncedLyrics: "[00:00.33] 思い出すのは君の歌", plainLyrics: "思い出すのは君の歌" };

test("the japanese lyrics win when a romanized version of the same song is listed first", () => {
	assert.equal(pickBest([romaji, japanese], 225), japanese);
	assert.equal(pickBest([japanese, romaji], 225), japanese);
});

test("japanese lyrics win even when only the romanized version has timing", () => {
	const japanesePlain = { id: 3, duration: 225, plainLyrics: "思い出すのは君の歌" };
	assert.equal(pickBest([romaji, japanesePlain], 225), japanesePlain);
});

test("a japanese song title in the metadata tags does not make a romanized result look japanese", () => {
	// Uploads carry the Japanese title in [ti:...] and [ar:...] tags, in the plain and the synced lyrics alike.
	const taggedRomaji = {
		id: 4,
		duration: 228,
		plainLyrics: "[ti:怪獣の花唄]\n[ar:Vaundy]\nOmoidasu no wa kimi no uta",
		syncedLyrics: "[ti:怪獣の花唄]\n[ar:Vaundy]\n[00:00.33] Omoidasu no wa kimi no uta",
	};
	const syncedRomaji = { id: 5, duration: 225, syncedLyrics: "[00:00.33] Omoidasu no wa kimi no uta" };
	// Were the tagged result taken for japanese, it would win; both are romanized, so timing decides.
	assert.equal(pickBest([taggedRomaji, syncedRomaji], 225), syncedRomaji);
});

test("japanese lyrics behind metadata tags are still japanese", () => {
	const taggedJapanese = { id: 6, duration: 225, plainLyrics: "[ti:怪獣の花唄]\n思い出すのは君の歌", syncedLyrics: "[ti:怪獣の花唄]\n[00:00.00]怪獣の花唄 - Vaundy\n[00:00.33] 思い出すのは君の歌" };
	const romaji = { id: 7, duration: 225, syncedLyrics: "[00:00.33] Omoidasu no wa kimi no uta" };
	assert.equal(pickBest([romaji, taggedJapanese], 225), taggedJapanese);
});

test("without japanese lyrics the old rules decide: timing first, then the closest length", () => {
	const syncedFar = { id: 6, duration: 229, syncedLyrics: "[00:00.33] Thinking about you" };
	const plainClose = { id: 7, duration: 225, plainLyrics: "Thinking about you" };
	assert.equal(pickBest([plainClose, syncedFar], 225), syncedFar, "synced lyrics win over a closer length");
	const plainFar = { id: 8, duration: 229, plainLyrics: "Thinking about you" };
	assert.equal(pickBest([syncedFar, plainFar], 225), syncedFar);
	const plainNearest = { id: 9, duration: 226, plainLyrics: "Thinking about you" };
	assert.equal(pickBest([plainFar, plainNearest], 225), plainNearest, "with equal timing the closest length wins");
});

test("a result whose length is far from the track is not used, even when it is japanese", () => {
	const japaneseLive = { id: 10, duration: 260, syncedLyrics: "[00:00.33] 思い出すのは君の歌" };
	assert.equal(pickBest([romaji, japaneseLive], 225), romaji);
});

test("a romanized result is still used when it is all there is", () => {
	assert.equal(pickBest([romaji], 225), romaji);
});

test("an instrumental is used when nothing else is", () => {
	const instrumental = { id: 11, duration: 225, instrumental: true };
	assert.equal(pickBest([instrumental], 225), instrumental);
	assert.equal(pickBest([], 225), null);
	assert.equal(pickBest(null, 225), null);
});

test("word timing is preferred only when the length is within 2 seconds", () => {
	const lines = { id: 20, duration: 225, syncedLyrics: "[00:00.33] Thinking about you" };
	const words = { ...lines, id: 21, duration: 227, hasWordSync: true, lyricsfile: "version: '1.0'" };
	assert.equal(pickBest([lines, words], 225), words);
	const tooFar = { ...words, id: 22, duration: 228 };
	assert.equal(pickBest([lines, tooFar], 225), lines);
});
