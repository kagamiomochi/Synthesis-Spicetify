import assert from "node:assert/strict";
import { test } from "node:test";
import "./helpers/browser.mjs";
import { LOCAL_WISP_RE } from "../src/constants.js";
import { normalizeText } from "../src/providers/youtube/client.js";
import { formatTime } from "../src/util.js";

test("normalizeText folds width and case and drops punctuation", () => {
	assert.equal(normalizeText("Ado"), "ado");
	assert.equal(normalizeText("ＡＤＯ"), "ado");
	assert.equal(normalizeText("ado!"), "ado");
	assert.equal(normalizeText("  Ado  -  Usseewa  "), "ado usseewa");
	assert.equal(normalizeText("ｱｲｳ"), "アイウ", "half-width kana become full-width");
	assert.equal(normalizeText("うっせぇわ"), "うっせぇわ", "non-Latin letters are kept");
	assert.equal(normalizeText("Vol.2 (feat. X)"), "vol 2 feat x");
});

test("normalizeText turns missing or empty input into an empty string", () => {
	assert.equal(normalizeText(null), "");
	assert.equal(normalizeText(undefined), "");
	assert.equal(normalizeText(""), "");
	assert.equal(normalizeText("!!!"), "");
	assert.equal(normalizeText(123), "123");
});

test("formatTime shows m:ss and nothing while the length is unknown", () => {
	assert.equal(formatTime(1000), "0:01");
	assert.equal(formatTime(65000), "1:05");
	assert.equal(formatTime(600000), "10:00");
	assert.equal(formatTime(3725000), "62:05", "hours are shown as minutes");
	for (const unknown of [0, -1, NaN, Infinity, undefined, null, "abc"]) {
		assert.equal(formatTime(unknown), "", String(unknown));
	}
});

test("formatTime rounds to the nearest second", () => {
	assert.equal(formatTime(59400), "0:59");
	assert.equal(formatTime(59500), "1:00");
});

test("LOCAL_WISP_RE accepts only a Wisp server on this machine", () => {
	for (const url of ["ws://localhost:6001/", "ws://localhost", "wss://localhost/path", "ws://127.0.0.1:6001/", "wss://127.0.0.1", "ws://[::1]:6001/", "ws://localhost?x=1", "ws://localhost#x"]) {
		assert.equal(LOCAL_WISP_RE.test(url), true, url);
	}
});

test("LOCAL_WISP_RE refuses look-alike hosts", () => {
	const lookalikes = [
		"ws://localhost.evil.com/",
		"ws://localhostx/",
		"ws://localhost@evil.com/",
		"ws://localhost:6001@evil.com/",
		"ws://127.0.0.1.example.com/",
		"ws://127.0.0.10/",
		"ws://evil.com/localhost",
		"http://localhost/",
		"wss://wisp.mercurywork.shop/",
		"localhost:6001",
		"",
	];
	for (const url of lookalikes) assert.equal(LOCAL_WISP_RE.test(url), false, url);
});
