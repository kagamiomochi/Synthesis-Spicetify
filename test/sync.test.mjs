import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { advance, audio, installPlayer, resetPlayback, runtime, state, track } from "./helpers/playback.mjs";
import { importFresh } from "./helpers/browser.mjs";
import { audioCanPlayAt } from "../src/playback/sync.js";

const URI = "spotify:local:placeholder";

let spotify;
let sync;
// sync.js keeps a few timers of its own in module variables, so every test loads its own copy.
beforeEach(async () => {
	resetPlayback();
	sync = await importFresh("../../src/playback/sync.js");
});
afterEach(() => mock.timers.reset());

// Our track plays on the audio at `audioAt` seconds; Spotify's clock (the silent placeholder) is at `spotifyAt`.
function playing({ audioAt = 10, spotifyAt = 10, isPlaying = true } = {}) {
	spotify = installPlayer({ uri: URI, playing: isPlaying, progressMs: spotifyAt * 1000 });
	state.status = "playing";
	state.current = track("t", 100_000);
	state.placeholderUri = URI;
	audio.duration = 100;
	audio.setPosition(audioAt, { playing: true });
	audio.seeks = 0;
}

// A stream that is still downloading: only these ranges can be played.
function streaming(...ranges) {
	runtime.activeStream = { sink: { isComplete: () => false }, job: { finished: false }, track: state.current };
	audio.setBuffered(...ranges);
}

const seeks = () => spotify.calls.filter((call) => call.startsWith("seek"));

// ---- audioCanPlayAt ----

test("audioCanPlayAt is true without a running stream, for a complete one and for a finished download", () => {
	assert.equal(audioCanPlayAt(50), true, "no stream: a whole file");
	runtime.activeStream = { sink: { isComplete: () => true }, job: { finished: false } };
	assert.equal(audioCanPlayAt(50), true);
	runtime.activeStream = { sink: { isComplete: () => false }, job: { finished: true } };
	assert.equal(audioCanPlayAt(50), true);
});

test("audioCanPlayAt needs the data to reach 1.5 seconds past the position", () => {
	audio.duration = 100;
	runtime.activeStream = { sink: { isComplete: () => false }, job: { finished: false } };
	audio.setBuffered([0, 20]);
	assert.equal(audioCanPlayAt(10), true);
	assert.equal(audioCanPlayAt(18.4), true);
	assert.equal(audioCanPlayAt(18.6), false, "less than the margin is left");
	assert.equal(audioCanPlayAt(25), false, "beyond what has arrived");
});

test("audioCanPlayAt accepts the end of the track and refuses a position before the data starts", () => {
	audio.duration = 100;
	runtime.activeStream = { sink: { isComplete: () => false }, job: { finished: false } };
	audio.setBuffered([50, 100]);
	assert.equal(audioCanPlayAt(99), true, "the data reaches the end of the track, so no margin is needed");
	assert.equal(audioCanPlayAt(20), false, "dropped from the buffer");
	audio.setBuffered([0, 10], [30, 60]);
	assert.equal(audioCanPlayAt(40), true, "any range will do");
	assert.equal(audioCanPlayAt(12), false, "in the gap");
});

// ---- syncSlave: when nothing is to be done ----

test("syncSlave does nothing while the track is loading or closed, or when Spotify is on another item", () => {
	playing({ audioAt: 10, spotifyAt: 50 });
	for (const status of ["idle", "loading"]) {
		state.status = status;
		sync.syncSlave();
	}
	state.status = "playing";
	spotify.uri = "spotify:track:other";
	sync.syncSlave();
	assert.equal(audio.seeks, 0);
	assert.deepEqual(spotify.calls, []);
});

test("a drift within 0.4 seconds is left alone", () => {
	playing({ audioAt: 10, spotifyAt: 10.3 });
	sync.syncSlave();
	playing({ audioAt: 10, spotifyAt: 9.7 });
	sync.syncSlave();
	assert.equal(audio.seeks, 0);
	assert.deepEqual(seeks(), []);
});

// ---- syncSlave: Spotify's clock is followed ----

test("a seek in Spotify moves the audio there", () => {
	playing({ audioAt: 10, spotifyAt: 40 });
	sync.syncSlave();
	assert.equal(audio.currentTime, 40);
	assert.deepEqual(seeks(), []);
});

test("a rewind in Spotify of several seconds is followed at once", () => {
	playing({ audioAt: 30, spotifyAt: 5 });
	sync.syncSlave();
	assert.equal(audio.currentTime, 5);
});

test("a small rewind has to last 0.6 seconds before it is followed, because Spotify's position can dip", async () => {
	playing({ audioAt: 10, spotifyAt: 8 });
	sync.syncSlave();
	assert.equal(audio.seeks, 0, "first seen");
	await advance(500);
	sync.syncSlave();
	assert.equal(audio.seeks, 0, "not long enough");
	await advance(150);
	sync.syncSlave();
	assert.equal(audio.currentTime, 8);
});

test("a dip that goes away starts the 0.6 seconds again the next time", async () => {
	playing({ audioAt: 10, spotifyAt: 8 });
	sync.syncSlave();
	await advance(500);
	spotify.progressMs = audio.currentTime * 1000; // Spotify's position is right again
	sync.syncSlave();
	await advance(500);
	spotify.progressMs = (audio.currentTime - 2) * 1000; // and dips again
	sync.syncSlave();
	await advance(300);
	spotify.progressMs = (audio.currentTime - 2) * 1000;
	sync.syncSlave();
	assert.equal(audio.seeks, 0, "300 ms into the second dip");
	await advance(400);
	spotify.progressMs = (audio.currentTime - 2) * 1000;
	sync.syncSlave();
	assert.equal(audio.seeks, 1, "700 ms into it");
});

test("Spotify a little ahead of the audio is moved back to the audio instead of skipping the audio forward", () => {
	playing({ audioAt: 10, spotifyAt: 10.7 });
	sync.syncSlave();
	assert.equal(audio.seeks, 0, "the audio is not seeked");
	assert.deepEqual(seeks(), ["seek 10000"]);
});

test("Spotify is moved at most once per 0.8 seconds", async () => {
	const ahead = () => (spotify.progressMs = (audio.currentTime + 0.7) * 1000); // Spotify keeps being 0.7 s ahead
	playing({ audioAt: 10, spotifyAt: 10.7 });
	sync.syncSlave();
	await advance(300);
	ahead();
	sync.syncSlave();
	assert.equal(seeks().length, 1);
	await advance(600);
	ahead();
	sync.syncSlave();
	assert.equal(seeks().length, 2);
});

test("right after the clock is released, Spotify follows the audio, not the other way round", () => {
	playing({ audioAt: 10, spotifyAt: 8.5 });
	runtime.startupUntil = Date.now() + 4000;
	sync.syncSlave();
	assert.equal(audio.seeks, 0, "no rewind");
	assert.deepEqual(seeks(), ["seek 10000"]);
	playing({ audioAt: 10, spotifyAt: 40 });
	runtime.startupUntil = Date.now() - 1;
	sync.syncSlave();
	assert.equal(audio.currentTime, 40, "after the start a real seek is followed again");
});

test("after a queue change a drift under 2 seconds moves Spotify, a bigger one is a seek", () => {
	playing({ audioAt: 10, spotifyAt: 8.5 });
	runtime.followAudioUntil = Date.now() + 8000;
	sync.syncSlave();
	assert.equal(audio.seeks, 0);
	assert.deepEqual(seeks(), ["seek 10000"]);

	playing({ audioAt: 10, spotifyAt: 20 });
	runtime.followAudioUntil = Date.now() + 8000;
	sync.syncSlave();
	assert.equal(audio.currentTime, 20);
});

test("after the audio has ended Spotify may still be inside the end of its placeholder, which is not followed", () => {
	playing({ audioAt: 100, spotifyAt: 99 });
	audio.ended = true;
	sync.syncSlave();
	assert.equal(audio.seeks, 0);
	assert.equal(audio.playCalls, 0, "an ended audio is not started again");
	// but Spotify far from the end is a seek back
	playing({ audioAt: 100, spotifyAt: 20 });
	audio.ended = true;
	sync.syncSlave();
	assert.equal(audio.currentTime, 20);
});

test("a seek into data that has not been downloaded stops Spotify's clock until it has", () => {
	playing({ audioAt: 10, spotifyAt: 50 });
	streaming([0, 20]);
	sync.syncSlave();
	assert.equal(state.holding, true);
	assert.equal(audio.paused, true);
	assert.deepEqual(spotify.calls, ["pause"]);
	assert.ok(state.suppressUntil > Date.now(), "our pause is not the user's");
	assert.equal(audio.seeks, 0, "and the audio was not sent where there is nothing");
});

test("a held clock stays held while the data is missing, even if Spotify is started", () => {
	playing({ audioAt: 10, spotifyAt: 50 });
	streaming([0, 20]);
	state.holding = true;
	sync.syncSlave();
	assert.deepEqual(spotify.calls, ["pause"], "Spotify was playing: it is stopped again");
	assert.equal(state.holding, true);
	sync.syncSlave();
	assert.deepEqual(spotify.calls, ["pause"], "already stopped: nothing more to do");
});

test("a held clock is released once the data has arrived", () => {
	playing({ audioAt: 10, spotifyAt: 50, isPlaying: false });
	streaming([0, 60]);
	state.holding = true;
	sync.syncSlave();
	assert.equal(state.holding, false);
	assert.deepEqual(spotify.calls, ["play"]);
});

// ---- syncSlave: play and pause ----

// The player bar is the one thing here that needs a DOM; without an active track it has nothing to draw.
test("a pause in Spotify pauses the audio and the state", () => {
	playing({ isPlaying: false });
	state.current = null;
	sync.syncSlave();
	assert.equal(audio.paused, true);
	assert.equal(state.status, "paused");
});

test("a play in Spotify starts a paused audio and the state", () => {
	playing({});
	state.current = null;
	audio.pause();
	state.status = "paused";
	sync.syncSlave();
	assert.equal(audio.paused, false);
	assert.equal(state.status, "playing");
});

test("a running audio is not started again", () => {
	playing({});
	sync.syncSlave();
	assert.equal(audio.playCalls, 0);
});

// ---- releaseClock ----

test("releaseClock does nothing when the clock is not held", () => {
	playing({});
	sync.releaseClock();
	assert.deepEqual(spotify.calls, []);
	assert.equal(runtime.startupUntil, 0);
});

test("releaseClock brings Spotify to the audio, lets it run and starts the start-up window", () => {
	playing({ audioAt: 12, spotifyAt: 0, isPlaying: false });
	state.holding = true;
	sync.releaseClock();
	assert.equal(state.holding, false);
	assert.deepEqual(spotify.calls, ["seek 12000", "play"]);
	assert.ok(runtime.startupUntil - Date.now() >= 3999);
});

test("releaseClock leaves Spotify's position alone when it is close enough", () => {
	playing({ audioAt: 12, spotifyAt: 12.2, isPlaying: false });
	state.holding = true;
	sync.releaseClock();
	assert.deepEqual(spotify.calls, ["play"]);
});
