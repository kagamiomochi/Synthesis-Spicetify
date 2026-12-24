import assert from "node:assert/strict";
import { test } from "node:test";
import "./helpers/browser.mjs";

const { pickVideoFormat } = await import("../src/video/source.js");

const format = (height, codec, extra = {}) => ({ height, mimeType: `video/webm; codecs="${codec}"`, url: "u", bitrate: 1, ...extra });

test("takes the largest playable format up to 480p, preferring VP9", () => {
	const formats = [format(1080, "vp9"), format(480, "av01"), format(480, "vp9"), format(360, "vp9")];
	assert.equal(pickVideoFormat(formats, () => true), formats[2]);
});

test("skips formats the player cannot decode", () => {
	const formats = [format(480, "avc1"), format(360, "vp9")];
	assert.equal(pickVideoFormat(formats, (mime) => !mime.includes("avc1")), formats[1]);
	assert.equal(pickVideoFormat(formats, () => false), null);
});

const { nextSegment } = await import("../src/video/transcode.js");

test("converts from the playback position and goes back only when the position does", () => {
	const segments = [{ duration: 6 }, { duration: 6 }, { duration: 6 }];
	assert.equal(nextSegment(segments, new Set(), 7), 1);
	assert.equal(nextSegment(segments, new Set([1, 2]), 7), -1);
	assert.equal(nextSegment(segments, new Set([1, 2]), 0), 0);
});
