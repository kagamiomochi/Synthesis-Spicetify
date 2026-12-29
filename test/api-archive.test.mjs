import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { net, reply } from "./helpers/net.mjs";
import { config } from "../src/config.js";
import { resetCurl } from "../src/net/curl.js";
import { parsePlaceholderTitle, placeholderTitle } from "../src/placeholders/tags.js";
import { archiveResetCache, archiveTracks } from "../src/providers/archive/api.js";
import { createArchiveSearch } from "../src/providers/archive/search.js";
import { archiveFetchAudio } from "../src/providers/archive/stream.js";

const item = {
	metadata: { title: "Live", creator: "Band", collection: ["etree"] },
	files: [
		{ name: "d1/02 Two.flac", title: "Two", track: "2", length: "100.5" },
		{ name: "d1/02 Two.mp3", original: "d1/02 Two.flac", format: "VBR MP3" },
		{ name: "d1/01 One.mp3", title: "One", track: "1", length: "1:05" },
		{ name: "secret.mp3", private: "true" },
	],
};

beforeEach(() => {
	resetCurl();
	archiveResetCache();
	net.reset();
	config.playbackEnabled = true;
});

test("tracks are the public MP3s in track order, with the tags of the original", () => {
	const tracks = archiveTracks("some.item_1", item).map((entry) => entry.track);
	assert.deepEqual(tracks.map((track) => [track.title, track.durationMs]), [["One", 65000], ["Two", 100500]]);
	const parsed = parsePlaceholderTitle(placeholderTitle(tracks[0]));
	assert.deepEqual([parsed.provider.id, parsed.id], ["archive", tracks[0].id]);
});

test("stream-only items give no tracks", () => {
	assert.deepEqual(archiveTracks("x", { ...item, metadata: { collection: ["etree", "stream_only"] } }), []);
});

test("song search opens the matching items, and the file is downloaded", async () => {
	net.handler = ({ url }) => {
		if (url.includes("advancedsearch")) return reply({ response: { numFound: 1, docs: [{ identifier: "show" }] } });
		if (url.includes("/metadata/")) return reply(item);
		return reply(new Uint8Array([1, 2, 3]));
	};
	const tracks = await createArchiveSearch("two").take(10);
	assert.deepEqual(tracks.map((track) => track.title), ["Two"]);
	const { blob } = await archiveFetchAudio(tracks[0]);
	assert.equal(blob.size, 3);
	assert.equal(net.calls.at(-1).url, "https://archive.org/download/show/d1/02%20Two.mp3");
});
