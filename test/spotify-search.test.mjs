import assert from "node:assert/strict";
import { test } from "node:test";
import "./helpers/browser.mjs";
import { spotify } from "../src/ui/search/spotify.js";

const reply = (key, items, totalCount) => {
	globalThis.Spicetify.GraphQL = { Definitions: {}, Request: async () => ({ data: { searchV2: { [key]: { items, totalCount } } } }) };
};

test("tracks are converted and unplayable ones are dropped", async () => {
	const data = { uri: "spotify:track:abc", name: "Song", artists: { items: [{ profile: { name: "Ado" } }] }, duration: { totalMilliseconds: 1000 } };
	reply("tracksV2", [{ item: { data } }, { item: { data: { ...data, uri: "spotify:track:no", playability: { playable: false } } } }], 2);
	const session = spotify.createSearch("ado");
	const tracks = await session.take(10);
	assert.deepEqual(tracks.map((t) => [t.provider, t.id, t.artists, t.durationMs]), [["spotify", "abc", ["Ado"], 1000]]);
	assert.equal(session.hasMore, false);
});

test("a reply without results is an error", async () => {
	reply("other", []);
	await assert.rejects(spotify.createArtistSearch("x").take(5), /Spotify search failed/);
});
