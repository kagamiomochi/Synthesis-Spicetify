import assert from "node:assert/strict";
import { test } from "node:test";
import "./helpers/browser.mjs";
import {
	PLACEHOLDER_ALBUM,
	isPlaceholderAlbum,
	keyOfAlbum,
	keyOfItem,
	parsePlaceholderItem,
	parsePlaceholderTitle,
	placeholderAlbum,
	placeholderArtist,
	placeholderName,
	placeholderTitle,
} from "../src/placeholders/tags.js";
import { providers } from "../src/providers/index.js";

const yt = { provider: "youtube", id: "dQw4w9WgXcQ" };
const sc = { provider: "soundcloud", id: "1234567890" };
const nico = { provider: "niconico", id: "sm9" };

test("the title tag is the bare ID for YouTube and tag.ID for the other services", () => {
	assert.equal(placeholderTitle(yt), "dQw4w9WgXcQ");
	assert.equal(placeholderTitle(sc), "sc.1234567890");
	assert.equal(placeholderTitle(nico), "nico.sm9");
});

test("the album tag is the identity of a placeholder", () => {
	assert.equal(PLACEHOLDER_ALBUM, "Synthesis");
	assert.equal(placeholderAlbum(yt), "Synthesis dQw4w9WgXcQ");
	assert.equal(placeholderAlbum(sc), "Synthesis sc.1234567890");
});

test("every service's key is read back as the same service and ID", () => {
	for (const track of [yt, sc, nico]) {
		const parsed = parsePlaceholderTitle(placeholderTitle(track));
		assert.equal(parsed?.provider, providers[track.provider]);
		assert.equal(parsed?.id, track.id);
	}
});

test("a title that is not a valid key is refused", () => {
	for (const bad of ["", "   ", null, undefined, "short", "sc.abc", "sc.", "nico.xx9", "nico.sm", "unknown.123", "dQw4w9WgXcQ!", "a".repeat(81)]) {
		assert.equal(parsePlaceholderTitle(bad), null, JSON.stringify(bad));
	}
});

test("a tag only counts for the service that owns it", () => {
	// An ID that is valid for one service is not accepted under another service's tag.
	assert.equal(parsePlaceholderTitle("sc.dQw4w9WgXcQ"), null);
	assert.equal(parsePlaceholderTitle("nico.1234567890"), null);
	// The default service has no tag, so a bare numeric SoundCloud ID is not a YouTube ID either.
	assert.equal(parsePlaceholderTitle("1234567890"), null);
});

test("surrounding spaces are ignored", () => {
	assert.equal(parsePlaceholderTitle("  dQw4w9WgXcQ  ")?.id, "dQw4w9WgXcQ");
});

test("album tags are recognised and give back their key", () => {
	assert.equal(isPlaceholderAlbum("Synthesis dQw4w9WgXcQ"), true);
	assert.equal(isPlaceholderAlbum("Synthesis sc.123"), true);
	assert.equal(keyOfAlbum("Synthesis sc.123"), "sc.123");
	assert.equal(keyOfAlbum("  Synthesis nico.sm9  "), "nico.sm9");
	for (const other of ["Synthesis", "Synthesis ", "Synthesis nonsense", "synthesis dQw4w9WgXcQ", "Greatest Hits", "", null, undefined]) {
		assert.equal(isPlaceholderAlbum(other), false, JSON.stringify(other));
		assert.equal(keyOfAlbum(other), null, JSON.stringify(other));
	}
});

test("Spotify items are recognised by their album", () => {
	const item = { album: { name: "Synthesis nico.sm9" }, name: "Whatever" };
	assert.equal(parsePlaceholderItem(item)?.id, "sm9");
	assert.equal(keyOfItem(item), "nico.sm9");
	for (const other of [{ album: { name: "Other" } }, { album: {} }, {}, null, undefined]) {
		assert.equal(parsePlaceholderItem(other), null);
		assert.equal(keyOfItem(other), null);
	}
});

test("artist and title tags carry the real text, with control characters replaced", () => {
	assert.equal(placeholderArtist({ provider: "youtube", artists: ["A", "B"] }), "A, B");
	assert.equal(placeholderArtist({ provider: "youtube", artists: ["Line\nBreak\u0000"] }), "Line Break");
	assert.equal(placeholderName({ provider: "youtube", id: "x", title: "  Tab\tTitle " }), "Tab Title");
});

test("a track without artists or title never gets an empty tag", () => {
	assert.equal(placeholderArtist({ provider: "youtube" }), "YouTube");
	assert.equal(placeholderArtist({ provider: "soundcloud", artists: [] }), "SoundCloud");
	assert.equal(placeholderArtist({ provider: "niconico", artists: ["  "] }), "niconico");
	assert.equal(placeholderName(nico), "nico.sm9");
	assert.equal(placeholderName({ ...yt, title: "\n" }), "dQw4w9WgXcQ");
});
