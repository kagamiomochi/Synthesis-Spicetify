import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import "./helpers/browser.mjs";
import { config } from "../src/config.js";
import { isSkipIntoLocalFiles } from "../src/playback/events.js";
import { runtime, state } from "../src/playback/state.js";

const LOCAL = "spotify:internal:local-files";
const ACTIVE = "spotify:local:Artist:Synthesis+active:Title:180";
const OTHER = "spotify:local:Artist:Synthesis+other:Title:180";

// Spotify's own next button: the player left the active placeholder for another item of the same context.
const skip = (now = OTHER, prevContext = LOCAL) => isSkipIntoLocalFiles({ uri: ACTIVE }, { uri: now }, prevContext);

function spotify({ context = LOCAL, repeat = 0 } = {}) {
	Spicetify.Player = { data: { context: { uri: context } }, getRepeat: () => repeat };
	Spicetify.Queue = { nextTracks: [] };
}

beforeEach(() => {
	config.autoRecommend = true;
	state.status = "playing";
	state.current = { provider: "youtube", id: "abc", title: "Song", artists: ["Artist"] };
	state.placeholderUri = ACTIVE;
	state.autoChain = false;
	runtime.pendingAuto = null;
	runtime.startingUri = null;
	spotify();
});

test("Next in the Local Files context is a skip into local files, also when no recommendation is ready", () => {
	assert.equal(skip(), true);
});

test("nothing is redirected with autoplay off or when no track of ours is active", () => {
	config.autoRecommend = false;
	assert.equal(skip(), false);
	config.autoRecommend = true;
	state.status = "idle";
	assert.equal(skip(), false);
	state.status = "playing";
	state.current = null;
	assert.equal(skip(), false);
});

test("a placeholder that is not the active one is not a skip", () => {
	assert.equal(isSkipIntoLocalFiles({ uri: "spotify:track:xyz" }, { uri: OTHER }, LOCAL), false);
});

test("the track the user just started on the search page plays as asked", () => {
	runtime.startingUri = OTHER;
	assert.equal(skip(), false);
});

test("a playlist or album that was started in Spotify itself is left alone", () => {
	spotify({ context: "spotify:playlist:abc" });
	assert.equal(skip(OTHER, LOCAL), false); // the context changed since the last song
	assert.equal(skip(OTHER, "spotify:playlist:abc"), false); // a playlist decides what follows
});

test("repeat-one keeps the track, repeat-all does not keep Spotify out of the local files", () => {
	spotify({ repeat: 2 });
	assert.equal(skip(), false);
	spotify({ repeat: 1 });
	assert.equal(skip(), true);
});

test("the recommendation that was queued is not a skip", () => {
	runtime.pendingAuto = OTHER;
	assert.equal(skip(OTHER), false);
	assert.equal(skip("spotify:local:Artist:Synthesis+third:Title:180"), true);
});
