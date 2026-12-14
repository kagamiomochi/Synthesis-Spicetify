import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { clearLog, debug, debugError, getLogText, initErrorLog, isOurs, logError, logInfo, logSize, logWarn, recordLog, sanitize } from "../src/log.js";

// The helpers also print to the console: keep the test output clean.
for (const method of ["log", "warn", "error"]) console[method] = () => {};

beforeEach(() => clearLog());

test("sanitize removes the query of a URL but keeps host and path", () => {
	assert.equal(sanitize("GET https://rr1---sn.example.com/videoplayback?expire=1&sig=SECRET&key=abc failed"), "GET https://rr1---sn.example.com/videoplayback?… failed");
	assert.equal(sanitize("wss://wisp.example.org/path#frag"), "wss://wisp.example.org/path?…");
	assert.equal(sanitize("plain https://example.com/a/b text"), "plain https://example.com/a/b text");
});

test("sanitize hides tokens, cookies and UUIDs", () => {
	assert.equal(sanitize("Authorization: Bearer abc.def-123"), "Authorization: [hidden]");
	assert.equal(sanitize("header Bearer abc.def-123 sent"), "header Bearer [hidden] sent");
	assert.equal(sanitize("cookie=SAPISID=xyz; other"), "cookie=[hidden] other");
	assert.equal(sanitize('token: "123e4567-e89b-12d3-a456-426614174000"'), "token: [hidden]");
	assert.equal(sanitize("user 123e4567-e89b-12d3-a456-426614174000 saved"), "user [uuid] saved");
});

test("sanitize leaves ordinary text alone", () => {
	const text = "appendBuffer #3 (65536 bytes) threw QuotaExceededError";
	assert.equal(sanitize(text), text);
});

test("entries are kept in order with level and scope", () => {
	debug("mse", "start");
	debugError("audio", "error: code 4");
	logWarn("prefetch skipped");
	logInfo("loaded");
	logError("search failed");
	const lines = getLogText().split("\n");
	assert.equal(lines.length, 5);
	assert.match(lines[0], /^\d\d:\d\d:\d\d\.\d{3} INFO  \[mse\] start$/);
	assert.match(lines[1], /ERROR \[audio\] error: code 4$/);
	assert.match(lines[2], /WARN  prefetch skipped$/);
	assert.match(lines[3], /INFO  loaded$/);
	assert.match(lines[4], /ERROR search failed$/);
});

test("the console output keeps the prefix that people filter by", () => {
	const calls = [];
	const original = console.warn;
	console.warn = (...args) => calls.push(args);
	logWarn("something", 42);
	console.warn = original;
	assert.deepEqual(calls, [["[Synthesis Spicetify] something", 42]]);
});

test("errors are described with their name, message and the top of the stack", () => {
	const error = new TypeError("boom");
	logError("playback failed", error);
	const line = getLogText();
	assert.match(line, /playback failed TypeError: boom \| at /);
	assert.ok(line.split(" | ").length <= 4, "head plus at most three frames");
});

test("objects and error-likes are described, never thrown on", () => {
	logWarn("state", { expected: "a", current: "b" });
	logWarn("like", { name: "DOMException", message: "The operation was aborted." });
	const circular = {};
	circular.self = circular;
	assert.doesNotThrow(() => logWarn("circular", circular));
	const text = getLogText();
	assert.match(text, /state \{"expected":"a","current":"b"\}/);
	assert.match(text, /like DOMException: The operation was aborted\./);
	assert.match(text, /circular \[object Object\]/);
});

test("secrets in an error message do not reach the log", () => {
	logError("request failed", new Error("403 for https://example.com/x?sig=SECRET"));
	assert.doesNotMatch(getLogText(), /SECRET/);
});

test("the same line again is counted instead of repeated", () => {
	for (let i = 0; i < 5; i++) logWarn("lyrics lookup failed", new Error("HTTP 503"));
	logWarn("something else");
	const lines = getLogText().split("\n");
	assert.equal(lines.length, 2);
	assert.match(lines[0], /\(x5\)$/);
});

test("the log keeps the newest 300 entries", () => {
	for (let i = 0; i < 350; i++) debug("n", `entry ${i}`);
	assert.equal(logSize(), 300);
	const lines = getLogText().split("\n");
	assert.match(lines[0], /entry 50$/);
	assert.match(lines[299], /entry 349$/);
});

test("a long entry is cut", () => {
	logWarn("x".repeat(5000));
	assert.ok(getLogText().length < 700);
});

test("recording never throws", () => {
	const bad = { get message() { throw new Error("getter"); } };
	assert.doesNotThrow(() => recordLog("error", "", [bad]));
});

test("clearLog empties the log", () => {
	debug("a", "b");
	clearLog();
	assert.equal(logSize(), 0);
	assert.equal(getLogText(), "");
});

test("isOurs recognises this extension by stack, message or file name", () => {
	const ours = new Error("x");
	ours.stack = "Error: x\n    at f (https://host/extensions/synthesis-spicetify.js:10:5)";
	assert.equal(isOurs(ours), true);
	assert.equal(isOurs(new Error("[Synthesis Spicetify] failed")), true);
	assert.equal(isOurs("Synthesis Spicetify exploded"), true);
	assert.equal(isOurs(new Error("y"), "https://host/extensions/synthesis_spicetify.js"), true);
});

test("isOurs ignores errors of Spotify and of other extensions", () => {
	const other = new Error("x");
	other.stack = "Error: x\n    at g (https://host/xpui.js:1:1)\n    at h (https://host/extensions/other.js:2:2)";
	assert.equal(isOurs(other), false);
	assert.equal(isOurs(undefined), false);
	assert.equal(isOurs(null, ""), false);
	assert.equal(isOurs("network error"), false);
});

test("initErrorLog records unhandled errors of this extension only", () => {
	const target = new EventTarget();
	globalThis.window = target;
	try {
		initErrorLog();
		const emit = (type, fields) => target.dispatchEvent(Object.assign(new Event(type), fields));

		const ours = new Error("render failed");
		ours.stack = "Error: render failed\n    at x (https://host/extensions/synthesis-spicetify.js:1:1)";
		emit("unhandledrejection", { reason: ours });
		// The stack is set by hand: the one of a new Error here would contain the path of this repository.
		const spotify = Object.assign(new Error("belongs to Spotify"), { stack: "Error: belongs to Spotify\n    at y (https://host/xpui.js:3:3)" });
		emit("unhandledrejection", { reason: spotify });
		emit("error", { error: ours, message: "render failed", filename: "" });
		emit("error", { error: undefined, message: "Script error.", filename: "https://host/xpui.js" });
		emit("error", { error: undefined, message: "ResizeObserver loop", filename: "https://host/extensions/synthesis-spicetify.js" });

		const lines = getLogText().split("\n");
		assert.equal(lines.length, 3);
		assert.match(lines[0], /ERROR \[unhandled\] Error: render failed/);
		assert.match(lines[1], /ERROR \[uncaught\] Error: render failed/);
		assert.match(lines[2], /ERROR \[uncaught\] ResizeObserver loop/);
	} finally {
		delete globalThis.window;
	}
});
