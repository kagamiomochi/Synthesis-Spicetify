import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { net, reply } from "./helpers/net.mjs";
import { importFresh } from "./helpers/browser.mjs";
import { resetCurl } from "../src/net/curl.js";

const track = { provider: "youtube", id: "v1", title: "Song (Official Video)", artists: ["Band - Topic"], durationMs: 200000 };
const found = { duration: 200, syncedLyrics: "[00:01.00] hello", plainLyrics: "hello" };
let loadLyrics;
let direct; // URLs asked with the plain fetch

function plainFetch(respond) {
	globalThis.fetch = async (url) => {
		direct.push(new URL(url));
		return respond(new URL(url));
	};
}

beforeEach(async () => {
	resetCurl();
	net.reset();
	direct = [];
	// The module remembers its cache and which transport works, so every test gets a fresh one.
	({ loadLyrics } = await importFresh("../../src/lyrics/lrclib.js"));
});

test("searches go from exact to loose and stop at the first usable result", async () => {
	plainFetch((url) => reply(url.searchParams.get("q") === "Song Band" ? [found] : []));
	const result = await loadLyrics(track);
	assert.equal(result.kind, "synced");
	assert.deepEqual(
		direct.map((url) => Object.fromEntries(url.searchParams)),
		[{ track_name: "Song (Official Video)", artist_name: "Band" }, { track_name: "Song", artist_name: "Band" }, { q: "Song Band" }],
	);
});

test("a miss is remembered, and concurrent calls share one lookup", async () => {
	plainFetch(() => reply([]));
	const [a, b] = await Promise.all([loadLyrics(track), loadLyrics(track)]);
	assert.deepEqual(a, { kind: "none" });
	assert.equal(a, b);
	const count = direct.length;
	await loadLyrics(track);
	assert.equal(direct.length, count);
});

test("an HTTP error rejects and is not remembered", async () => {
	plainFetch(() => reply("", { status: 500 }));
	await assert.rejects(loadLyrics(track), /HTTP 500/);
	plainFetch(() => reply([found]));
	assert.equal((await loadLyrics(track)).kind, "synced");
});

test("a blocked plain fetch falls back to libcurl and stays there", async () => {
	plainFetch(() => {
		throw new TypeError("blocked by CSP");
	});
	net.handler = () => reply([found]);
	await loadLyrics(track);
	await loadLyrics({ ...track, id: "v2" });
	assert.equal(direct.length, 1);
	assert.equal(net.calls.length, 2);
	assert.ok(net.calls[0].url.startsWith("https://lrclib.net/api/search?"));
});

test("plain and instrumental results keep their kind", async () => {
	plainFetch(() => reply([{ duration: 200, plainLyrics: " text " }]));
	assert.deepEqual(await loadLyrics(track), { kind: "plain", text: "text" });
	plainFetch(() => reply([{ duration: 200, instrumental: true }]));
	assert.deepEqual(await loadLyrics({ ...track, id: "v2" }), { kind: "instrumental" });
});

test("a result keeps the ID of the LRCLIB record it came from", async () => {
	plainFetch(() => reply([{ ...found, id: 42 }]));
	assert.equal((await loadLyrics(track)).sourceId, 42);
});
