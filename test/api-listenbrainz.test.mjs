import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { net, reply } from "./helpers/net.mjs";
import { importFresh } from "./helpers/browser.mjs";
import { config } from "../src/config.js";
import { resetCurl } from "../src/net/curl.js";

const track = { provider: "youtube", id: "v1", title: "Song", artists: ["A", "B"], album: "Disc", durationMs: 200000.4 };
let api;
let sent; // { url, init } of the plain fetch

function plainFetch(respond) {
	globalThis.fetch = async (url, init) => {
		sent.push({ url, init });
		return respond();
	};
}

beforeEach(async () => {
	resetCurl();
	net.reset();
	sent = [];
	config.listenbrainzToken = "token-1";
	api = await importFresh("../../src/scrobble/listenbrainz.js");
});

test("a finished listen is submitted in the ListenBrainz form", async () => {
	plainFetch(() => reply({ status: "ok" }));
	assert.equal(await api.submitListen("single", track, 1700000000), "ok");
	const [{ url, init }] = sent;
	assert.equal(url, "https://api.listenbrainz.org/1/submit-listens");
	assert.equal(init.method, "POST");
	assert.equal(init.headers.Authorization, "Token token-1");
	const body = JSON.parse(init.body);
	assert.equal(body.listen_type, "single");
	assert.equal(body.payload[0].listened_at, 1700000000);
	const metadata = body.payload[0].track_metadata;
	assert.equal(metadata.artist_name, "A, B");
	assert.equal(metadata.release_name, "Disc");
	assert.equal(metadata.additional_info.duration_ms, 200000);
	assert.equal(metadata.additional_info.music_service, "music.youtube.com");
});

test("playing_now carries no timestamp, and a Spotify track names its Spotify URL", async () => {
	plainFetch(() => reply({}));
	await api.submitListen("playing_now", { provider: "spotify", id: "abc", title: "S", artists: ["A"] });
	const [payload] = JSON.parse(sent[0].init.body).payload;
	assert.equal("listened_at" in payload, false);
	assert.equal(payload.track_metadata.additional_info.spotify_id, "https://open.spotify.com/track/abc");
	assert.equal("duration_ms" in payload.track_metadata.additional_info, false);
	assert.equal("release_name" in payload.track_metadata, false);
});

for (const [status, outcome] of [[401, "unauthorized"], [429, "retry"], [500, "retry"], [503, "retry"], [400, "rejected"]]) {
	test(`HTTP ${status} resolves with "${outcome}"`, async () => {
		plainFetch(() => reply("", { status }));
		assert.equal(await api.submitListen("single", track, 1), outcome);
	});
}

test("when both transports fail the listen is retried later", async () => {
	plainFetch(() => {
		throw new TypeError("offline");
	});
	net.handler = () => {
		throw new Error("offline");
	};
	assert.equal(await api.submitListen("single", track, 1), "retry");
});

test("validateToken reads the answer and rejects on an HTTP error", async () => {
	plainFetch(() => reply({ valid: true, user_name: "me" }));
	assert.deepEqual(await api.validateToken("t"), { valid: true, userName: "me" });
	plainFetch(() => reply({ valid: false }));
	assert.deepEqual(await api.validateToken("t"), { valid: false, userName: "" });
	plainFetch(() => reply("", { status: 500 }));
	await assert.rejects(api.validateToken("t"), /HTTP 500/);
});

test("a blocked plain fetch goes through libcurl with the same request", async () => {
	plainFetch(() => {
		throw new TypeError("blocked");
	});
	net.handler = () => reply({ valid: true });
	await api.validateToken("t");
	await api.validateToken("t");
	assert.equal(sent.length, 1);
	assert.equal(net.calls.length, 2);
	assert.equal(net.calls[0].headers.get("authorization"), "Token t");
});
