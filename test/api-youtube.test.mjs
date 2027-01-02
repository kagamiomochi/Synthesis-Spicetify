import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { net, reply, youtube } from "./helpers/net.mjs";
import { config } from "../src/config.js";
import { resetCurl } from "../src/net/curl.js";
import { downloadFormat, pickAudioFormat, RETRY_STEPS, youtubeFetchAudio, youtubeReset } from "../src/providers/youtube/audio.js";
import { youtubeFetchComments } from "../src/providers/youtube/comments.js";
import { createYoutubeSearch, youtubeFetchDisplay } from "../src/providers/youtube/search.js";

for (const step of RETRY_STEPS) step.delay = 0;

const format = { mimeType: 'audio/webm; codecs="opus"', url: "https://r1.googlevideo.com/videoplayback?a=1", bitrate: 1, contentLength: "3" };
const player = (status, extra = {}) => reply({ playabilityStatus: { status, reason: extra.reason }, streamingData: extra.streamingData });

beforeEach(() => {
	resetCurl();
	youtubeReset();
	net.reset();
	config.playbackEnabled = true;
	config.clients = ["visionos", "tv_samsung"];
	youtube.client = { session: { context: { client: { visitorData: "visitor" } }, player: { signature_timestamp: 1 } } };
});

// The requests of a download: warm-up, /player (by client id) and googlevideo.
function serve({ byClient, media = () => reply(new Uint8Array([1, 2, 3])) }) {
	net.handler = (call) => {
		if (call.url.includes("/youtubei/v1/player")) return byClient(call.headers.get("x-youtube-client-name"));
		if (call.url.includes("googlevideo")) return media(call);
		return reply("");
	};
}

test("the next client is tried when one is refused", async () => {
	serve({ byClient: (id) => (id === "101" ? player("LOGIN_REQUIRED") : player("OK", { streamingData: { adaptiveFormats: [format] } })) });
	const { blob } = await youtubeFetchAudio({ id: "v1" });
	assert.equal(blob.size, 3);
	const body = JSON.parse(net.calls.find((call) => call.method === "POST").body);
	assert.equal(body.videoId, "v1");
	assert.equal(body.context.client.visitorData, "visitor");
});

test("when every client fails the error lists each of them", async () => {
	serve({ byClient: () => player("UNPLAYABLE", { reason: "gone" }) });
	await assert.rejects(youtubeFetchAudio({ id: "v1" }), /visionos: UNPLAYABLE: gone \| tv_samsung: UNPLAYABLE: gone/);
});

test("a failure after the audio has started is final", async () => {
	let requests = 0;
	serve({
		byClient: () => player("OK", { streamingData: { adaptiveFormats: [{ ...format, contentLength: "100" }] } }),
		// The stream dries up after the first bytes.
		media: () => reply(new Uint8Array(requests++ ? 0 : 3)),
	});
	await assert.rejects(youtubeFetchAudio({ id: "v1" }), /incomplete download/);
	assert.equal(net.calls.filter((call) => call.method === "POST").length, 1);
});

const playable = () => player("OK", { streamingData: { adaptiveFormats: [format] } });

test("a 403 is retried with a new URL", async () => {
	let requests = 0;
	serve({ byClient: playable, media: () => (requests++ < 2 ? reply("", { status: 403 }) : reply(new Uint8Array([1, 2, 3]))) });
	const { blob } = await youtubeFetchAudio({ id: "v1" });
	assert.equal(blob.size, 3);
	assert.equal(net.calls.filter((call) => call.method === "POST").length, 3);
});

test("a lasting 403 fails after every retry step", async () => {
	serve({ byClient: playable, media: () => reply("", { status: 403 }) });
	await assert.rejects(youtubeFetchAudio({ id: "v1" }), /visionos: googlevideo returned HTTP 403/);
	assert.equal(net.calls.filter((call) => call.method === "POST").length, 2 * (RETRY_STEPS.length + 1));
});

test("an aborted download rejects with AbortError", async () => {
	serve({ byClient: () => player("OK") });
	await assert.rejects(youtubeFetchAudio({ id: "v1" }, { signal: AbortSignal.abort() }), { name: "AbortError" });
});

test("large files are asked for in 10 MiB ranges", async () => {
	const chunk = 10 * 1024 * 1024;
	net.handler = ({ url }) => {
		const [from, to] = new URL(url).searchParams.get("range").split("-").map(Number);
		return reply(new Uint8Array(to - from + 1));
	};
	const blob = await downloadFormat("https://r1.googlevideo.com/v?a=1", chunk + 5, "audio/webm");
	assert.equal(blob.size, chunk + 5);
	assert.deepEqual(net.calls.map((call) => new URL(call.url).searchParams.get("range")), [`0-${chunk - 1}`, `${chunk}-${chunk + 4}`]);
});

test("the audio format is Opus first, then by bitrate, without dubbed tracks", () => {
	const pick = (formats) => pickAudioFormat({ adaptiveFormats: formats })?.id ?? null;
	const f = (id, mimeType, bitrate, extra = {}) => ({ id, mimeType, bitrate, url: "u", ...extra });
	assert.equal(pick([f("aac", "audio/mp4", 256), f("opus", "audio/webm; codecs=opus", 64)]), "opus");
	assert.equal(pick([f("lo", "audio/mp4", 1), f("hi", "audio/mp4", 2), f("dub", "audio/mp4", 9, { audioTrack: { audioIsDefault: false } })]), "hi");
	assert.equal(pick([f("video", "video/mp4", 1), f("nourl", "audio/mp4", 1, { url: undefined })]), null);
});

test("formats the browser cannot decode are skipped", (t) => {
	const original = globalThis.MediaSource;
	t.after(() => (globalThis.MediaSource = original));
	globalThis.MediaSource = { isTypeSupported: (mime) => mime.startsWith("audio/webm") };
	const f = (id, mimeType) => ({ id, mimeType, bitrate: 1, url: "u" });
	assert.equal(pickAudioFormat({ adaptiveFormats: [f("aac", "audio/mp4")] }), null);
	assert.equal(pickAudioFormat({ adaptiveFormats: [f("aac", "audio/mp4"), f("opus", "audio/webm")] }).id, "opus");
});

const shelf = { contents: [{ type: "MusicShelf", contents: [{ id: "s1", title: "Song", artists: [{ name: "A" }] }] }], has_continuation: false };
const videoSearchFails = async (_, { type }) => {
	if (type === "video") throw new Error("400");
	return shelf;
};

test("one failing list does not fail a batch that the other list fills", async () => {
	youtube.client.music = { search: videoSearchFails };
	assert.deepEqual((await createYoutubeSearch("song").take(1)).map((track) => track.id), ["s1"]);
});

test("when both lists fail the search rejects", async () => {
	youtube.client.music = {
		search: async () => {
			throw new Error("INVALID_ARGUMENT");
		},
	};
	await assert.rejects(createYoutubeSearch("song").take(5), /INVALID_ARGUMENT/);
});

test("a failing list does not hide the results of a finished one, and its error still surfaces later", async () => {
	youtube.client.music = { search: videoSearchFails };
	const search = createYoutubeSearch("song");
	assert.deepEqual((await search.take(5)).map((track) => track.id), ["s1"]);
	assert.equal(search.hasMore, true);
	// Nothing is left to hand out, so the failure is reported and can be retried.
	await assert.rejects(search.take(5), /400/);
	youtube.client.music.search = async () => ({ contents: [{ type: "MusicShelf", contents: [{ id: "m1", title: "Video" }] }], has_continuation: false });
	assert.deepEqual((await search.take(5)).map((track) => track.id), ["m1"]);
	assert.equal(search.hasMore, false);
});

test("turned off comments are an empty list, other errors are thrown", async () => {
	youtube.client.getComments = async () => {
		throw new Error("Comments page did not have any content.");
	};
	assert.deepEqual(await youtubeFetchComments({ id: "v" }), { comments: [], next: null });
	youtube.client.getComments = async () => {
		throw new Error("HTTP 500");
	};
	await assert.rejects(youtubeFetchComments({ id: "v" }), /HTTP 500/);
});

test("oEmbed gives the display data without the Topic suffix", async () => {
	net.handler = () => reply({ title: "Song", author_name: "Band - Topic" });
	const display = await youtubeFetchDisplay("v1");
	assert.equal(display.artist, "Band");
	assert.equal(display.thumbnail, "https://i.ytimg.com/vi/v1/hqdefault.jpg");
	net.handler = () => reply("", { status: 401 });
	await assert.rejects(youtubeFetchDisplay("v1"), /HTTP 401/);
});

test("the player request carries the visitor data of the warm-up page", async () => {
	net.handler = (call) => {
		if (call.url.includes("/youtubei/v1/player")) return player("OK", { streamingData: { adaptiveFormats: [format] } });
		if (call.url.includes("googlevideo")) return reply(new Uint8Array([1, 2, 3]));
		return reply('<script>ytcfg.set({"VISITOR_DATA":"page\\u003d\\u003d"});</script>');
	};
	await youtubeFetchAudio({ id: "v1" });
	const call = net.calls.find((c) => c.method === "POST");
	assert.equal(call.headers.get("x-goog-visitor-id"), "page==");
	assert.equal(JSON.parse(call.body).context.client.visitorData, "page==");
});
