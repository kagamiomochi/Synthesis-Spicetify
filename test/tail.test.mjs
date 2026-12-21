import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { FakeMedia, advance, audio, installPlayer, resetPlayback, runClock, runtime, state, track } from "./helpers/playback.mjs";
import { getAudioUrl } from "../src/playback/audio-cache.js";
import { holdTail, tailLeft } from "../src/playback/tail.js";
import { providers } from "../src/providers/index.js";

providers.test = { fetchAudio: async () => ({ blob: new Blob(["audio"]) }) };

const PLACEHOLDER = "spotify:local:placeholder";
const NEXT = "spotify:local:next";

let spotify;
beforeEach(() => {
	resetPlayback();
	spotify = installPlayer({ uri: PLACEHOLDER, playing: true });
});
afterEach(() => mock.timers.reset());

// Our track is playing `left` seconds before its end (the track is 200 s long).
function playingWithLeft(left) {
	state.status = "playing";
	state.current = track("t", 200_000);
	state.placeholderUri = PLACEHOLDER;
	audio.duration = 200;
	audio.setPosition(200 - left, { playing: true });
}

test("a switch some seconds before the end is held for the rest of the track", () => {
	playingWithLeft(8);
	assert.equal(tailLeft(PLACEHOLDER), 8);
});

test("a switch with 15 seconds left is still held, one with more is not, one with 0.5 or less is not worth holding", () => {
	playingWithLeft(15);
	assert.equal(tailLeft(PLACEHOLDER), 15);
	playingWithLeft(15.5);
	assert.equal(tailLeft(PLACEHOLDER), 0, "longer than any crossfade");
	playingWithLeft(0.5);
	assert.equal(tailLeft(PLACEHOLDER), 0);
	playingWithLeft(0.6);
	assert.ok(Math.abs(tailLeft(PLACEHOLDER) - 0.6) < 1e-6);
});

test("a switch is followed at once when it is not a crossfade", () => {
	playingWithLeft(8);
	state.status = "paused";
	assert.equal(tailLeft(PLACEHOLDER), 0, "our track was not playing");
	state.status = "loading";
	assert.equal(tailLeft(PLACEHOLDER), 0);

	playingWithLeft(8);
	state.current = null;
	assert.equal(tailLeft(PLACEHOLDER), 0, "no active track");

	playingWithLeft(8);
	assert.equal(tailLeft("spotify:local:another"), 0, "Spotify left some other item");

	playingWithLeft(8);
	state.advancingUntil = Date.now() + 1000;
	assert.equal(tailLeft(PLACEHOLDER), 0, "Spotify was being moved on purpose");
	state.advancingUntil = Date.now() - 1;
	assert.equal(tailLeft(PLACEHOLDER), 8);

	runtime.userSkipAt = Date.now() - 1000;
	assert.equal(tailLeft(PLACEHOLDER), 0, "a skip we sent a moment ago");
	runtime.userSkipAt = Date.now() - 1600;
	assert.equal(tailLeft(PLACEHOLDER), 8, "a skip long ago says nothing");
});

test("a switch is followed at once when the audio has ended, is paused or has no known length", () => {
	playingWithLeft(8);
	audio.ended = true;
	assert.equal(tailLeft(PLACEHOLDER), 0);
	audio.ended = null;

	audio.pause();
	assert.equal(tailLeft(PLACEHOLDER), 0);

	playingWithLeft(8);
	audio.duration = NaN;
	state.current = track("t", 0);
	assert.equal(tailLeft(PLACEHOLDER), 0, "no duration from the player or the track");
});

test("the length of the track is used while the player does not know it yet", () => {
	playingWithLeft(8);
	audio.duration = NaN; // a stream that is still being decoded
	state.current = track("t", 200_000);
	assert.equal(tailLeft(PLACEHOLDER), 8);
});

// ---- holdTail ----

// The player is the Web Audio engine (or anything that is not the audio element), so no overlap is possible and the
// old track is waited for.
function enginePlaying(left) {
	playingWithLeft(left);
	const engine = { paused: false, ended: false, duration: 200, currentTime: 200 - left };
	runtime.player = engine;
	return engine;
}

test("without an overlap, holdTail waits until the audio has ended and then starts the next track", async () => {
	const engine = enginePlaying(3);
	spotify.uri = NEXT;
	let done = 0;
	const held = holdTail(NEXT, 3, () => done++);
	assert.equal(state.tailHold, NEXT, "nothing else may start the next item meanwhile");
	await advance(0);
	assert.deepEqual(spotify.calls, ["pause"], "Spotify's silent next item is held");
	assert.ok(state.suppressUntil > Date.now(), "and that pause is not taken for the user's");

	await advance(1500);
	assert.equal(done, 0, "still playing");
	engine.ended = true;
	await runClock(held, 100);
	assert.equal(done, 1);
	assert.equal(state.tailHold, null, "the hold is released");
});

test("without an overlap, the next track also starts when the audio is within a tenth of a second of its end", async () => {
	const engine = enginePlaying(3);
	spotify.uri = NEXT;
	let done = 0;
	const held = holdTail(NEXT, 3, () => done++);
	await advance(500);
	engine.currentTime = 199.95;
	await runClock(held, 100);
	assert.equal(done, 1);
});

test("without an overlap, the next track starts after the expected time plus the grace even if the audio never ends", async () => {
	enginePlaying(2);
	spotify.uri = NEXT;
	let done = 0;
	const held = holdTail(NEXT, 2, () => done++);
	await advance(4000);
	assert.equal(done, 0, "2 s + 3 s of grace have not passed");
	await runClock(held, 100);
	assert.equal(done, 1);
});

test("a hold is dropped, and the next track not started, when something changed meanwhile", async () => {
	for (const change of [
		() => (runtime.playToken += 1), // another track took over
		() => (state.status = "idle"), // the track was closed
		() => (spotify.uri = "spotify:track:chosen"), // the user chose something else in Spotify
	]) {
		resetPlayback();
		spotify = installPlayer({ uri: PLACEHOLDER, playing: true });
		const engine = enginePlaying(3);
		spotify.uri = NEXT;
		let done = 0;
		const held = holdTail(NEXT, 3, () => done++);
		await advance(300);
		change();
		engine.ended = true;
		await runClock(held, 100);
		assert.equal(done, 0);
		assert.equal(state.tailHold, null);
	}
});

test("a hold for a token that is already stale does nothing after the pause", async () => {
	enginePlaying(3);
	spotify.uri = NEXT;
	let done = 0;
	const held = holdTail(NEXT, 3, () => done++);
	runtime.playToken += 1;
	await runClock(held, 100);
	assert.equal(done, 0);
	assert.equal(state.tailHold, null);
});

// With the audio element playing and the download finished, the old track goes on in a second element.
async function playingFromElement(id) {
	const current = track(id, 60_000);
	await getAudioUrl(current);
	playingWithLeft(8);
	state.current = current;
	audio.duration = 60;
	audio.setPosition(52, { playing: true });
	FakeMedia.startLatencyMs = 60;
}

test("with an overlap, the next track is started over the old one's tail at once", async () => {
	await playingFromElement("overlap");
	spotify.uri = NEXT;
	let done = 0;
	await runClock(holdTail(NEXT, 8, () => done++));
	assert.equal(done, 1);
	assert.ok(runtime.outgoing, "the old track plays on in the second element");
	assert.equal(audio.paused, true);
	assert.equal(state.tailHold, null);
});

test("with an overlap, the second element is dropped when Spotify was moved elsewhere while it was made", async () => {
	await playingFromElement("overlap-moved");
	spotify.uri = NEXT;
	let done = 0;
	const held = holdTail(NEXT, 8, () => done++);
	// the user picks something else in Spotify while the second element is being aligned
	setTimeout(() => (spotify.uri = "spotify:track:chosen"), 100);
	await runClock(held);
	assert.equal(done, 0);
	assert.equal(runtime.outgoing, null, "the overlap was ended");
	assert.equal(state.tailHold, null);
});

test("with an overlap, a new start while it is made takes the old audio away without starting anything", async () => {
	await playingFromElement("overlap-token");
	spotify.uri = NEXT;
	let done = 0;
	const held = holdTail(NEXT, 8, () => done++);
	setTimeout(() => (runtime.playToken += 1), 100);
	await runClock(held);
	assert.equal(done, 0);
	assert.equal(audio.paused, false, "the old track was not silenced for a hand-over that did not happen");
	assert.equal(state.tailHold, null);
});
