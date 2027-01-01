import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { net, reply } from "./helpers/net.mjs";
import { config } from "../src/config.js";
import { cookieJar, curlFetch, forgetPlayerUserAgent, getActiveWisp, resetCurl } from "../src/net/curl.js";

beforeEach(() => {
	resetCurl();
	forgetPlayerUserAgent();
	cookieJar.clear();
	net.reset();
	config.playbackEnabled = false;
	config.publicPlayback = false;
	config.wispServers = ["wss://a.example/", "wss://b.example/"];
	net.handler = () => reply("ok");
});

test("the next Wisp is used when one does not answer", async () => {
	net.probe = (wisp) => {
		if (wisp.includes("a.example")) throw new Error("refused");
		return reply(null, { status: 204 });
	};
	await curlFetch("https://api.example/x");
	assert.equal(getActiveWisp(), "wss://b.example/");
	assert.equal(net.calls[0].wisp, "wss://b.example/");
	assert.equal(net.sessions[0].closed, true, "the session of the failed Wisp is closed");
});

test("with no usable Wisp the error names every one, and the next call tries again", async () => {
	net.probe = () => reply("", { status: 500 });
	await assert.rejects(curlFetch("https://api.example/x"), /a\.example.*HTTP 500.*b\.example/);
	net.probe = null;
	assert.equal((await curlFetch("https://api.example/x")).status, 200);
});

test("the local Wisp is tried first whenever playback is enabled, with the public one as the fallback", async () => {
	await curlFetch("https://api.example/x");
	assert.equal(getActiveWisp(), "wss://a.example/", "playback off: public only");
	resetCurl();
	config.playbackEnabled = true;
	config.publicPlayback = true;
	await curlFetch("https://api.example/x");
	assert.equal(getActiveWisp(), config.localWisp);
	resetCurl();
	net.probe = (wisp) => {
		if (wisp === config.localWisp) throw new Error("refused");
		return reply(null, { status: 204 });
	};
	await curlFetch("https://api.example/x");
	assert.equal(getActiveWisp(), "wss://a.example/");
});

test("YouTube cookies are kept, sent back to YouTube only, and dropped when expired", async () => {
	net.handler = () => reply("", { cookies: ["VISITOR=abc; Path=/", "OLD=1"] });
	await curlFetch("https://www.youtube.com/");
	net.handler = () => reply("", { cookies: ["OLD=; expires=Thu, 01 Jan 1970 00:00:00 GMT"] });
	await curlFetch("https://music.youtube.com/");
	assert.equal(net.calls[1].headers.get("cookie"), "VISITOR=abc; OLD=1");
	await curlFetch("https://youtube.com.evil.example/");
	assert.equal(net.calls[2].headers.get("cookie"), null);
	assert.deepEqual([...cookieJar.keys()], ["VISITOR"]);
});

test("cookies of other hosts are not stored", async () => {
	net.handler = () => reply("", { cookies: ["x=1"] });
	await curlFetch("https://api.example/x");
	assert.equal(cookieJar.size, 0);
});

test("the User-Agent of the player request is reused for the media download", async () => {
	await curlFetch("https://www.youtube.com/youtubei/v1/player", { method: "POST", headers: { "User-Agent": "player-ua" } });
	await curlFetch("https://r1.googlevideo.com/videoplayback");
	assert.equal(net.calls[1].headers.get("user-agent"), "player-ua");
	forgetPlayerUserAgent();
	await curlFetch("https://r1.googlevideo.com/videoplayback");
	assert.equal(net.calls[2].headers.get("user-agent"), null);
});

test("a Request object is unpacked, and init.body wins over the Request's own body", async () => {
	const request = new Request("https://api.example/x", { method: "POST", body: "raw", headers: { "x-a": "1" } });
	await curlFetch(request, { body: "processed" });
	assert.equal(net.calls[0].url, "https://api.example/x");
	assert.equal(net.calls[0].method, "POST");
	assert.equal(net.calls[0].body, "processed");
	assert.equal(net.calls[0].headers.get("x-a"), "1");
});

test("a request that never answers times out and is aborted", async () => {
	net.handler = ({ signal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
	await assert.rejects(curlFetch("https://api.example/x?sig=secret", { timeout: 20 }), (error) => {
		assert.equal(error.name, "TimeoutError");
		assert.ok(!error.message.includes("secret"), "a signed URL must not appear in the message");
		return true;
	});
	assert.equal(net.calls[0].signal.aborted, true);
});
