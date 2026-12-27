import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { net, reply, storage } from "./helpers/net.mjs";
import { importFresh } from "./helpers/browser.mjs";
import { resetCurl } from "../src/net/curl.js";

const KEY = "synthesis-spicetify:soundcloud-client-id";
const OLD = "a".repeat(32);
const NEW = "b".repeat(32);
const API = "https://api-v2.soundcloud.com";
let soundcloudCall;

// soundcloud.com with two of its own scripts and one third-party script; the last own script holds the id.
function website(url) {
	if (url === "https://soundcloud.com/") {
		return reply('<script src="https://a-v2.sndcdn.com/assets/1.js"></script><script crossorigin src="https://a-v2.sndcdn.com/assets/2.js"></script><script src="https://ads.example/3.js"></script>');
	}
	if (url.endsWith("/2.js")) return reply(`x({client_id:"${NEW}"})`);
	if (url.endsWith("/1.js")) return reply("nothing");
	return null;
}

beforeEach(async () => {
	resetCurl();
	net.reset();
	({ soundcloudCall } = await importFresh("../../src/providers/soundcloud/api.js"));
});

test("the client_id is read from SoundCloud's own scripts only, stored, and reused", async () => {
	net.handler = ({ url }) => website(url) ?? reply({ ok: 1 });
	await soundcloudCall(`${API}/tracks/1`);
	await soundcloudCall(`${API}/tracks/2`, { limit: 5 });
	assert.equal(storage.get(KEY), NEW);
	assert.equal(net.calls.filter((call) => call.url === "https://soundcloud.com/").length, 1);
	assert.ok(!net.calls.some((call) => call.url.includes("ads.example")));
	const last = new URL(net.calls.at(-1).url);
	assert.equal(last.searchParams.get("client_id"), NEW);
	assert.equal(last.searchParams.get("limit"), "5");
});

test("a rejected stored client_id is replaced once for concurrent calls", async () => {
	storage.set(KEY, OLD);
	net.handler = ({ url }) => website(url) ?? (url.includes(OLD) ? reply("", { status: 401 }) : reply({ ok: 1 }));
	const results = await Promise.all([soundcloudCall(`${API}/tracks/1`), soundcloudCall(`${API}/tracks/2`)]);
	assert.deepEqual(results, [{ ok: 1 }, { ok: 1 }]);
	assert.equal(storage.get(KEY), NEW);
	assert.equal(net.calls.filter((call) => call.url === "https://soundcloud.com/").length, 1);
});

test("a second refusal is reported with its status, without another retry", async () => {
	storage.set(KEY, OLD);
	net.handler = ({ url }) => website(url) ?? reply("", { status: 403 });
	await assert.rejects(soundcloudCall(`${API}/tracks/1`), (error) => error.status === 403);
	assert.equal(net.calls.filter((call) => call.url.startsWith(API)).length, 2);
});

test("when no client_id is found the next call looks again", async () => {
	net.handler = () => reply("<html></html>");
	await assert.rejects(soundcloudCall(`${API}/tracks/1`), /could not find/);
	net.handler = ({ url }) => website(url) ?? reply({ ok: 1 });
	assert.deepEqual(await soundcloudCall(`${API}/tracks/1`), { ok: 1 });
});

test("search follows next_href, drops duplicates and unplayable tracks, and ends", async () => {
	storage.set(KEY, OLD);
	const { createSoundcloudSearch } = await import("../src/providers/soundcloud/search.js");
	const item = (id, extra = {}) => ({ kind: "track", id, title: `t${id}`, user: { username: "u" }, ...extra });
	net.handler = ({ url }) =>
		url.includes("offset=1")
			? reply({ collection: [item(1), item(4)], next_href: null })
			: reply({ collection: [item(1), item(2, { policy: "SNIP" }), item(3, { streamable: false })], next_href: `${API}/search/tracks?offset=1` });
	const search = createSoundcloudSearch("q");
	assert.deepEqual((await search.take(10)).map((track) => track.id), ["1", "4"]);
	assert.equal(search.hasMore, false);
});

test("playlist entries without details are looked up, keeping the playlist order", async () => {
	const { createSoundcloudPlaylistTracks } = await import("../src/providers/soundcloud/search.js");
	const { resetCurl: reset } = await import("../src/net/curl.js");
	reset();
	storage.set(KEY, OLD);
	net.handler = ({ url }) => {
		const { pathname, searchParams } = new URL(url);
		if (pathname.startsWith("/playlists/")) return reply({ tracks: [{ id: 1, title: "a" }, { id: 2 }, { id: 3 }] });
		assert.equal(searchParams.get("ids"), "2,3");
		return reply([{ id: 3, title: "c" }, { id: 2, title: "b" }]);
	};
	const tracks = await createSoundcloudPlaylistTracks({ id: "9" }).take(10);
	assert.deepEqual(tracks.map((track) => track.title), ["a", "b", "c"]);
});

test("artist tracks fall back to all tracks only when there is no top list", async () => {
	const { soundcloudArtistTracks } = await import("../src/providers/soundcloud/search.js");
	storage.set(KEY, OLD);
	net.handler = ({ url }) => (url.includes("/toptracks") ? reply("", { status: 404 }) : reply({ collection: [{ id: 1, title: "a" }] }));
	assert.equal((await soundcloudArtistTracks({ id: "5" })).length, 1);
	net.handler = () => reply("", { status: 500 });
	await assert.rejects(soundcloudArtistTracks({ id: "5" }), /HTTP 500/);
});

test("audio: a failing transcoding falls through to the next one", async () => {
	const { soundcloudFetchAudio } = await import("../src/providers/soundcloud/stream.js");
	const { config } = await import("../src/config.js");
	config.playbackEnabled = true;
	globalThis.document = { createElement: () => ({ canPlayType: () => "probably" }) };
	storage.set(KEY, OLD);
	const transcoding = (name, protocol) => ({ url: `${API}/media/${name}`, preset: "mp3_1_0", format: { protocol } });
	net.handler = ({ url }) => {
		const { pathname, hostname } = new URL(url);
		if (pathname === "/tracks/1") return reply({ media: { transcodings: [transcoding("hls", "hls"), transcoding("file", "progressive")] } });
		if (pathname === "/media/file") return reply("", { status: 404 });
		if (pathname === "/media/hls") return reply({ url: "https://cdn.example/a/list.m3u8" });
		if (hostname === "cdn.example" && pathname.endsWith(".m3u8")) return reply("#EXTM3U\n#EXTINF:1,\n0.mp3\n#EXTINF:1,\n1.mp3\n");
		return reply(new Uint8Array([pathname.endsWith("0.mp3") ? 1 : 2]));
	};
	const { blob, mime } = await soundcloudFetchAudio({ id: "1" });
	assert.equal(mime, "audio/mpeg");
	assert.deepEqual([...new Uint8Array(await blob.arrayBuffer())], [1, 2]);
});
