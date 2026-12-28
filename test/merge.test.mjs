import assert from "node:assert/strict";
import { test } from "node:test";
import "./helpers/browser.mjs";
import { isSameTrack, mergeSessions } from "../src/ui/search/merge.js";

const track = (provider, title, artists, seconds = 200) => ({ provider, id: `${provider}:${title}`, title, artists, durationMs: seconds * 1000 });

const session = (...pages) => ({
	get hasMore() {
		return pages.length > 0;
	},
	take: async () => pages.shift() ?? [],
});

test("an upload that names the artist in its title is the same track", () => {
	assert.ok(isSameTrack(track("youtube", "夜に駆ける", ["YOASOBI"]), track("niconico", "YOASOBI「夜に駆ける」 Official Music Video", ["uploader"], 202)));
});

test("another recording of a song stays", () => {
	const original = track("youtube", "Song", ["Artist"]);
	assert.ok(!isSameTrack(original, track("soundcloud", "Song (Official Instrumental)", ["Artist"])));
	assert.ok(!isSameTrack(original, track("soundcloud", "Song (Remix)", ["Artist"])));
	assert.ok(!isSameTrack(original, track("soundcloud", "Song", ["Someone else"])));
	assert.ok(!isSameTrack(original, track("soundcloud", "Song", ["Artist"], 230)));
});

test("results are interleaved and the preferred service wins a duplicate", async () => {
	const youtube = session([track("youtube", "a", ["x1"]), track("youtube", "Song", ["Artist"])]);
	const niconico = session([track("niconico", "Song", ["Artist"]), track("niconico", "b", ["x2"])]);
	const items = await mergeSessions([youtube, niconico], { dedupe: true }).take(10);
	assert.deepEqual(items.map((item) => item.id), ["youtube:a", "youtube:Song", "niconico:b"]);
});

test("a failing service is left out, and all failing is an error", async () => {
	const broken = () => ({ hasMore: true, take: async () => Promise.reject(new Error("down")) });
	const items = await mergeSessions([broken(), session([track("soundcloud", "a", [])])]).take(5);
	assert.equal(items.length, 1);
	await assert.rejects(mergeSessions([broken(), broken()]).take(5), /down/);
});

test("a slow service is handed out later", async () => {
	let release;
	const slow = { hasMore: true, take: () => new Promise((resolve) => (release = resolve)) };
	const merged = mergeSessions([slow, session([track("soundcloud", "fast", [])])], { timeoutMs: 10 });
	assert.deepEqual((await merged.take(4)).map((item) => item.title), ["fast"]);
	const next = merged.take(4);
	release([track("youtube", "late", [])]);
	assert.deepEqual((await next).map((item) => item.title), ["late"]);
});
