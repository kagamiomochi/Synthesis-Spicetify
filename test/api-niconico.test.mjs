import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { net, reply } from "./helpers/net.mjs";
import { resetCurl } from "../src/net/curl.js";
import { niconicoJson } from "../src/providers/niconico/api.js";
import { niconicoFetchComments } from "../src/providers/niconico/comments.js";
import { createNiconicoPlaylistTracks, createNiconicoSearch } from "../src/providers/niconico/search.js";
import { createPartLoader, niconicoOpenSession, niconicoReadPlaylist } from "../src/providers/niconico/stream.js";

const video = (n) => ({ id: `sm${n}`, title: `t${n}`, duration: 60, owner: { name: "o" } });
const data = (body) => reply({ meta: { status: 200 }, data: body });

beforeEach(() => {
	resetCurl();
	net.reset();
});

test("a refusal carries status, errorCode and reasonCode", async () => {
	net.handler = () => reply({ meta: { errorCode: "FORBIDDEN" }, data: { reasonCode: "PPV_VIDEO" } }, { status: 403 });
	await assert.rejects(niconicoJson("https://nvapi.nicovideo.jp/x"), (error) => {
		assert.deepEqual([error.status, error.errorCode, error.reasonCode], [403, "FORBIDDEN", "PPV_VIDEO"]);
		return true;
	});
});

test("a refusal with a non-JSON body still reports the status", async () => {
	net.handler = () => reply("<html>maintenance</html>", { status: 503 });
	await assert.rejects(niconicoJson("https://nvapi.nicovideo.jp/x"), (error) => error.status === 503 && error.errorCode === "");
});

test("a failed search page is asked for again", async () => {
	net.handler = () => reply("", { status: 500 });
	const search = createNiconicoSearch("q");
	await assert.rejects(search.take(5));
	net.handler = () => data({ items: [video(1)], hasNext: false });
	assert.equal((await search.take(5)).length, 1);
	assert.equal(new URL(net.calls.at(-1).url).searchParams.get("page"), "1");
	assert.equal(search.hasMore, false);
});

test("series and mylist answers are both read", async () => {
	net.handler = ({ url }) =>
		url.includes("/series/") ? data({ totalCount: 1, items: [{ video: video(1) }] }) : data({ mylist: { hasNext: false, items: [{ video: video(2) }] } });
	assert.equal((await createNiconicoPlaylistTracks({ id: "series:1" }).take(10))[0].id, "sm1");
	assert.equal((await createNiconicoPlaylistTracks({ id: "mylist:1" }).take(10))[0].id, "sm2");
});

test("comments leave out the owner's overlay and are sorted by time", async () => {
	net.handler = ({ url }) =>
		url.includes("v3_guest")
			? data({ comment: { nvComment: { server: "https://nv.example", threadKey: "k", params: {} } } })
			: data({ threads: [{ fork: "owner", comments: [{ body: "script" }] }, { fork: "main", comments: [{ body: "late", vposMs: 2000 }, { body: "early", vposMs: 1000 }] }] });
	const { comments } = await niconicoFetchComments({ id: "sm1" });
	assert.deepEqual(comments.map((comment) => comment.text), ["early", "late"]);
});

test("a session uses the server's watchTrackId, the best available audio and the domand cookie", async () => {
	net.handler = ({ url }) => {
		if (url.includes("v3_guest")) {
			const audios = [{ id: "low", isAvailable: true, qualityLevel: 1 }, { id: "locked", isAvailable: false, qualityLevel: 9 }, { id: "high", isAvailable: true, qualityLevel: 2 }];
			return data({ client: { watchTrackId: "track-1" }, media: { domand: { accessRightKey: "key", audios } } });
		}
		return reply({ data: { contentUrl: "https://cdn.example/master.m3u8" } }, { cookies: ["domand_bid=bid1; Path=/"] });
	};
	const session = await niconicoOpenSession("sm1");
	const rights = net.calls[1];
	assert.equal(new URL(rights.url).searchParams.get("actionTrackId"), "track-1");
	assert.equal(rights.headers.get("x-access-right-key"), "key");
	assert.deepEqual(JSON.parse(rights.body), { outputs: [["high"]] });
	assert.equal(session.headers.cookie, "domand_bid=bid1");
});

test("a master playlist is followed to the audio one, and unknown encryption is refused", async () => {
	net.handler = ({ url }) =>
		url.endsWith("master.m3u8")
			? reply('#EXTM3U\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="a",URI="audio.m3u8"\n#EXT-X-STREAM-INF:CODECS="mp4a.40.2"\nvideo.m3u8\n')
			: reply('#EXTM3U\n#EXT-X-MEDIA-SEQUENCE:7\n#EXT-X-MAP:URI="init.cmfa"\n#EXT-X-KEY:METHOD=AES-128,URI="k"\n#EXTINF:6,\n1.cmfa\n');
	const session = { contentUrl: "https://cdn.example/master.m3u8", headers: {} };
	const playlist = await niconicoReadPlaylist(session);
	assert.ok(net.calls[1].url.endsWith("/audio.m3u8"));
	assert.equal(playlist.segments[0].sequence, 7);
	assert.equal(playlist.codecs, "mp4a.40.2");
	net.handler = () => reply('#EXTM3U\n#EXT-X-KEY:METHOD=SAMPLE-AES,URI="k"\nx.cmfa\n');
	await assert.rejects(niconicoReadPlaylist(session), /unsupported HLS encryption/);
});

test("pieces are decrypted with the sequence number as IV and the key is fetched once", async () => {
	const raw = new Uint8Array(16).fill(5);
	const iv = new Uint8Array(16);
	iv[15] = 7;
	const key = await crypto.subtle.importKey("raw", raw, "AES-CBC", false, ["encrypt"]);
	const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-CBC", iv }, key, new Uint8Array([1, 2, 3])));
	net.handler = ({ url }) => reply(url.endsWith("/key") ? raw : encrypted);
	const load = createPartLoader({});
	const part = { url: "https://cdn.example/1", sequence: 7, key: { uri: "https://cdn.example/key", iv: "" } };
	assert.deepEqual([...(await load(part))], [1, 2, 3]);
	await load(part);
	assert.equal(net.calls.filter((call) => call.url.endsWith("/key")).length, 1);
});
