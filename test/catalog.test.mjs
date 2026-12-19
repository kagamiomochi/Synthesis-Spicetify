import assert from "node:assert/strict";
import { test } from "node:test";
import "./helpers/browser.mjs";
import { isOnSpotify, likedSongs } from "../src/home/catalog.js";

const track = (title, artist) => ({ provider: "youtube", id: title, title, artists: [artist], durationMs: 0 });
const searchReply = (...items) => ({ data: { searchV2: { topResultsV2: { itemsV2: items } } } });
const trackEntry = (name, ...artists) => ({
	item: { __typename: "TrackResponseWrapper", data: { __typename: "Track", name, artists: { items: artists.map((artist) => ({ profile: { name: artist } })) } } },
});
const albumEntry = (name, ...artists) => ({
	item: { __typename: "AlbumResponseWrapper", data: { __typename: "Album", name, artists: { items: artists.map((artist) => ({ profile: { name: artist } })) } } },
});

function answerSearchWith(reply) {
	globalThis.Spicetify.GraphQL = { Definitions: { searchModalResults: {} }, Request: async () => reply };
}

test("a song is on Spotify when the search has a track of that name by that artist", async () => {
	answerSearchWith(searchReply(trackEntry("Halo", "Prezioso", "Shibui")));
	assert.equal(await isOnSpotify(track("Halo（feat. Shibui）", "Prezioso")), true);
});

test("a song is not on Spotify when only another song or an album of that name comes back", async () => {
	answerSearchWith(searchReply(trackEntry("Hurricane", "Someone Else"), albumEntry("Hurricane Blasterjaxx", "Blasterjaxx")));
	assert.equal(await isOnSpotify(track("Hurricane", "Blasterjaxx")), false);
});

test("an error reply is not taken for \"not on Spotify\"", async () => {
	answerSearchWith({ errors: [{ message: "rate limited" }] });
	await assert.rejects(isOnSpotify(track("Error Song A", "Nobody")), /rate limited/);
	answerSearchWith({});
	await assert.rejects(isOnSpotify(track("Error Song B", "Nobody")), /no results in response/);
});

test("a failed look-up is not remembered, a finished one is", async () => {
	answerSearchWith({});
	await assert.rejects(isOnSpotify(track("Remembered Song", "Nobody")));
	answerSearchWith(searchReply(trackEntry("Remembered Song", "Nobody")));
	assert.equal(await isOnSpotify(track("Remembered Song", "Nobody")), true);
	answerSearchWith({});
	assert.equal(await isOnSpotify(track("Remembered Song", "Nobody")), true);
});

test("Liked Songs come from the library as { name, artists, duration_ms }, and songs without an artist are dropped", async () => {
	globalThis.Spicetify.Platform.LibraryAPI = {
		getTracks: async () => ({
			items: [
				{ name: "With Album Artist", duration: { milliseconds: 155000 }, album: { artist: { name: "MIMI" } } },
				{ name: "With Artists", artists: [{ name: "X" }] },
				{ name: "No Artist" },
			],
		}),
	};
	const songs = await likedSongs(10);
	assert.deepEqual(
		songs.sort((a, b) => a.name.localeCompare(b.name)),
		[
			{ name: "With Album Artist", artists: [{ name: "MIMI" }], duration_ms: 155000 },
			{ name: "With Artists", artists: [{ name: "X" }], duration_ms: 0 },
		]
	);
});

test("Liked Songs are limited to the count asked for", async () => {
	globalThis.Spicetify.Platform.LibraryAPI = {
		getTracks: async () => ({ items: Array.from({ length: 20 }, (_, i) => ({ name: `Song ${i}`, artists: [{ name: "X" }] })) }),
	};
	assert.equal((await likedSongs(3)).length, 3);
});
