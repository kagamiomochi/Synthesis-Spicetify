import assert from "node:assert/strict";
import { test } from "node:test";
import { MARKER_FILE, parseMarker } from "../src/placeholders/marker.js";

const marker = (path, version = 1) => JSON.stringify({ version, path });

test("the marker file name matches the one setup-wisp.mjs writes", async () => {
	const { readFile } = await import("node:fs/promises");
	const script = await readFile(new URL("../setup-wisp.mjs", import.meta.url), "utf8");
	assert.ok(script.includes(`const MARKER_FILE = "${MARKER_FILE}"`));
});

test("a marker whose path ends in the chosen folder gives the path", () => {
	assert.equal(parseMarker(marker("/home/me/Music/Synthesis"), "Synthesis"), "/home/me/Music/Synthesis");
	assert.equal(parseMarker(marker("C:\\Users\\me\\Music\\Synthesis"), "Synthesis"), "C:\\Users\\me\\Music\\Synthesis");
	assert.equal(parseMarker(marker("\\\\nas\\share\\Synthesis"), "Synthesis"), "\\\\nas\\share\\Synthesis");
});

test("non-ASCII folder names and a different letter case are accepted", () => {
	assert.equal(parseMarker(marker("/home/me/音楽/ダミー曲"), "ダミー曲"), "/home/me/音楽/ダミー曲");
	assert.equal(parseMarker(marker("C:\\Music\\Synthesis"), "synthesis"), "C:\\Music\\Synthesis");
});

test("a marker for another folder (renamed or copied) is refused", () => {
	assert.equal(parseMarker(marker("/home/me/Music/Synthesis"), "Other"), null);
});

test("relative paths, unknown versions and broken text are refused", () => {
	assert.equal(parseMarker(marker("Music/Synthesis"), "Synthesis"), null);
	assert.equal(parseMarker(marker("./Synthesis"), "Synthesis"), null);
	assert.equal(parseMarker(marker("/home/me/Synthesis", 2), "Synthesis"), null);
	assert.equal(parseMarker(JSON.stringify({ version: 1 }), "Synthesis"), null);
	assert.equal(parseMarker(JSON.stringify({ version: 1, path: 42 }), "Synthesis"), null);
	assert.equal(parseMarker("not json", "Synthesis"), null);
	assert.equal(parseMarker("", "Synthesis"), null);
});
