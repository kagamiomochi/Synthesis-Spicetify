import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import "./helpers/browser.mjs";
import { config } from "../src/config.js";
import { trackKey } from "../src/playback/audio-cache.js";
import { placeholderJobs } from "../src/placeholders/registry.js";
import { providers } from "../src/providers/index.js";
import { prepareRecommendation, queueRecommendation } from "../src/playback/recommend.js";
import { runtime, state } from "../src/playback/state.js";

const song = (id) => ({ provider: "test", id, title: `Song ${id}`, artists: [`Artist ${id}`], durationMs: 100000 });
const uriOf = (id) => `spotify:local:${id}`;
let queue;

providers.test = { idPattern: /./, recommend: async (track) => [song(`rec-of-${track.id}`), song(`alt-of-${track.id}`)] };

beforeEach(() => {
	queue = [];
	config.autoRecommend = true;
	runtime.pendingAuto = null;
	Spicetify.Player = { data: { context: { uri: "spotify:local-files" } }, getRepeat: () => 0 };
	Spicetify.Queue = {
		get nextTracks() {
			return queue.map((uri) => ({ provider: "queue", contextTrack: { uri, uid: uri } }));
		},
	};
	Spicetify.Platform.PlayerAPI = {
		addToQueue: async (items) => void queue.push(...items.map((item) => item.uri)),
		insertIntoQueue: async (items) => void queue.unshift(...items.map((item) => item.uri)),
		removeFromQueue: async (items) => {
			for (const item of items) queue.splice(queue.indexOf(item.uri), 1);
		},
	};
});

async function playAndQueue(id) {
	const next = song(`rec-of-${id}`);
	placeholderJobs.set(trackKey(next), Promise.resolve(uriOf(next.id)));
	placeholderJobs.set(trackKey(song(`alt-of-${id}`)), Promise.resolve(uriOf(`alt-of-${id}`)));
	state.current = song(id);
	prepareRecommendation(state.current);
	return queueRecommendation();
}

test("preparing the same track again does not queue a second recommendation", async () => {
	await playAndQueue("a");
	await playAndQueue("a");
	assert.deepEqual(queue, [uriOf("rec-of-a")]);
});

test("the recommendation of a track that was left does not stay in the queue", async () => {
	const { dropPendingRecommendation } = await import("../src/handoff/owned.js").catch(() => ({}));
	await playAndQueue("b");
	await dropPendingRecommendation?.(uriOf("c"));
	await playAndQueue("c");
	assert.deepEqual(queue, [uriOf("rec-of-c")]);
});
