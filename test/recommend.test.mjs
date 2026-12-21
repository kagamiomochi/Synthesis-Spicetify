import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import "./helpers/browser.mjs";
import { config } from "../src/config.js";
import { trackKey } from "../src/playback/audio-cache.js";
import { providers } from "../src/providers/index.js";
import { recommendationIsQueued, recommendationNeeded, recommendationOfActive, repeatsTrack, wouldFallIntoLocalFiles } from "../src/playback/recommend.js";
import { runtime, state } from "../src/playback/state.js";

const LOCAL = "spotify:internal:local-files";
const PLAYLIST = "spotify:playlist:abc";
const PENDING = "spotify:local:Artist:Synthesis+next:Title:180";

const queued = (uri, provider = "queue") => ({ provider, contextTrack: { uri } });

// What Spotify reports right now: the context the player runs in, the repeat mode and the queue.
function spotify({ context = LOCAL, repeat = 0, queue = [] } = {}) {
	Spicetify.Player = { data: { context: { uri: context } }, getRepeat: () => repeat };
	Spicetify.Queue = { nextTracks: queue };
}

beforeEach(() => {
	config.autoRecommend = true;
	runtime.pendingAuto = null;
	state.current = { provider: "youtube", id: "abc", title: "Song", artists: ["Artist"], durationMs: 180_000 };
	state.autoChain = false;
	spotify();
});

test("only repeating the single track counts as repeat", () => {
	spotify({ repeat: 0 });
	assert.equal(repeatsTrack(), false);
	spotify({ repeat: 1 }); // repeat all would loop over arbitrary local files
	assert.equal(repeatsTrack(), false);
	spotify({ repeat: 2 });
	assert.equal(repeatsTrack(), true);
});

test("a recommendation is needed in the Local Files context, not in a playlist", () => {
	assert.equal(recommendationNeeded(), true);
	spotify({ context: PLAYLIST });
	assert.equal(recommendationNeeded(), false);
	state.autoChain = true; // a track that came from a recommendation is followed by one again
	assert.equal(recommendationNeeded(), true);
});

test("with nothing else in line, the next item would be a local file", () => {
	assert.equal(wouldFallIntoLocalFiles(), true);
});

test("autoplay off, a playlist, repeat-one or the user's queue each keep Spotify from a local file", () => {
	config.autoRecommend = false;
	assert.equal(wouldFallIntoLocalFiles(), false);
	config.autoRecommend = true;

	spotify({ context: PLAYLIST });
	assert.equal(wouldFallIntoLocalFiles(), false);

	spotify({ repeat: 2 });
	assert.equal(wouldFallIntoLocalFiles(), false);

	spotify({ queue: [queued("spotify:track:mine")] });
	assert.equal(wouldFallIntoLocalFiles(), false);
});

test("a recommendation that is queued already is what follows, so an error may move on to it", () => {
	runtime.pendingAuto = PENDING;
	spotify({ queue: [queued(PENDING)] });
	assert.equal(recommendationIsQueued(), true);
	assert.equal(wouldFallIntoLocalFiles(), false);
});

test("a recommendation that left the queue does not count as queued", () => {
	runtime.pendingAuto = PENDING;
	spotify({ queue: [] }); // the user cleared the queue
	assert.equal(recommendationIsQueued(), false);
	assert.equal(wouldFallIntoLocalFiles(), true);
	spotify({ queue: [queued(PENDING, "context")] }); // the same URI, but not from the queue
	assert.equal(recommendationIsQueued(), false);
});

test("when the queue cannot be read the queued recommendation is trusted", () => {
	runtime.pendingAuto = PENDING;
	Spicetify.Queue = {};
	assert.equal(recommendationIsQueued(), true);
	runtime.pendingAuto = null;
	assert.equal(recommendationIsQueued(), false);
});

test("a lookup that is missing is started once for the active track", () => {
	let asked = 0;
	const original = providers.youtube.recommend;
	providers.youtube.recommend = async () => {
		asked++;
		return []; // nothing to play: the lookup itself rejects, which the callers deal with
	};
	try {
		const first = recommendationOfActive();
		assert.ok(first);
		assert.equal(first.key, trackKey(state.current));
		assert.equal(recommendationOfActive(), first, "the same lookup is handed out again");
		assert.equal(asked, 1);
		state.current = { ...state.current, id: "other" };
		assert.notEqual(recommendationOfActive(), first, "another track gets its own lookup");
		assert.equal(asked, 2);
	} finally {
		providers.youtube.recommend = original;
	}
});

test("no lookup is started without a track, with autoplay off or for a service without recommendations", () => {
	state.current = null;
	assert.equal(recommendationOfActive(), null);

	state.current = { provider: "youtube", id: "zzz", title: "Song", artists: ["Artist"] };
	config.autoRecommend = false;
	assert.equal(recommendationOfActive(), null);
	config.autoRecommend = true;

	const original = providers.youtube.recommend;
	delete providers.youtube.recommend;
	try {
		assert.equal(recommendationOfActive(), null);
	} finally {
		providers.youtube.recommend = original;
	}
});
