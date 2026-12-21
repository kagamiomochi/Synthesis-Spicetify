import assert from "node:assert/strict";
import { test } from "node:test";
import "./helpers/browser.mjs";
import { trackOfUri } from "../src/lyrics/spicy.js";
import { placeholderTracks, savedTracks } from "../src/playback/saved.js";

const URI = "spotify:local:a:b:c:100";

test("trackOfUri finds a track saved to a playlist (savedTracks is a plain object)", () => {
	const track = { provider: "youtube", id: "saved" };
	savedTracks[URI] = track;
	assert.equal(trackOfUri(URI), track);
	delete savedTracks[URI];
});

test("trackOfUri prefers the placeholder made this session", () => {
	const made = { provider: "youtube", id: "made" };
	placeholderTracks.set(URI, made);
	savedTracks[URI] = { provider: "youtube", id: "saved" };
	assert.equal(trackOfUri(URI), made);
	placeholderTracks.delete(URI);
	delete savedTracks[URI];
});

test("trackOfUri returns null for an unknown URI", () => {
	assert.equal(trackOfUri("spotify:local:x:y:z:1"), null);
});
