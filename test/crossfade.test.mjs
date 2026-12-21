import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { FakeMedia, advance, audio, installPlayer, resetPlayback, runClock, runtime, state, track } from "./helpers/playback.mjs";
import { getAudioUrl } from "../src/playback/audio-cache.js";
import { endCrossfade, spawnOutgoing, startCrossfade } from "../src/playback/crossfade.js";
import { providers } from "../src/providers/index.js";

// A service that "downloads" a tiny blob, so that a track can be put in the audio cache.
providers.test = { fetchAudio: async () => ({ blob: new Blob(["audio"]) }) };

let spotify;
beforeEach(() => {
	resetPlayback();
	spotify = installPlayer({ volume: 0.8 });
});
afterEach(() => mock.timers.reset());

// The old track is playing from 10 s on the main audio and its download is finished.
async function playingTrack(id) {
	const current = track(id);
	await getAudioUrl(current); // a promise that does not wait on timers
	state.current = current;
	audio.duration = 60;
	audio.setPosition(10, { playing: true });
	audio.volume = 0.8;
	FakeMedia.startLatencyMs = 60;
	return current;
}

// An overlap in progress, as spawnOutgoing leaves it: `remaining` seconds of the old track are left.
function outgoingWith(remaining, { playing = true } = {}) {
	const el = new FakeMedia();
	el.duration = 60;
	el.setPosition(60 - remaining, { playing });
	const out = { el, key: "test:old", gain: 1, fresh: true, timer: null, safety: null };
	runtime.outgoing = out;
	runtime.fadeIn = 0;
	return out;
}

test("spawnOutgoing moves the old track to a second element and silences the main audio", async () => {
	await playingTrack("hand-over");
	const token = runtime.playToken;
	const ok = await runClock(spawnOutgoing(token));
	assert.equal(ok, true);
	const out = runtime.outgoing;
	assert.ok(out && out.fresh && out.gain === 1);
	assert.equal(out.key, "test:hand-over");
	assert.equal(audio.paused, true, "the main audio stopped");
	assert.equal(out.el.paused, false, "the second element plays on");
	assert.equal(out.el.volume, 0.8, "it took over the volume the main audio had");
	assert.equal(runtime.fadeIn, 0, "the new track stays silent until its fade-in starts");
	assert.equal(audio.volume, 0);
	assert.ok(Math.abs(out.el.currentTime - 10.4) < 0.1, `the second element is where the main audio was (${out.el.currentTime})`);
});

test("spawnOutgoing changes nothing when it cannot overlap", async () => {
	const current = await playingTrack("no-overlap");
	const token = runtime.playToken;

	state.current = null;
	assert.equal(await spawnOutgoing(token), false, "no active track");
	state.current = current;

	runtime.player = { paused: false, ended: false }; // the Web Audio engine is playing
	assert.equal(await spawnOutgoing(token), false);
	runtime.player = audio;

	audio.pause();
	assert.equal(await spawnOutgoing(token), false, "paused");
	audio.setPosition(10, { playing: true });

	state.current = track("not-downloaded");
	assert.equal(await spawnOutgoing(token), false, "the download is not complete");
	state.current = current;

	assert.equal(runtime.outgoing, null);
	assert.equal(audio.paused, false, "the old track plays on untouched");
});

test("spawnOutgoing drops its element when the second element is not ready or a new track took over", async () => {
	await playingTrack("not-ready");
	const stale = runtime.playToken - 1;
	assert.equal(await runClock(spawnOutgoing(stale)), false, "a stale token");
	let el = FakeMedia.instances.at(-1);
	assert.equal(el.getAttribute("src"), null, "its source was released");
	assert.equal(audio.paused, false);

	FakeMedia.instances.length = 0;
	const originalLoads = Object.getOwnPropertyDescriptor(FakeMedia.prototype, "src");
	Object.defineProperty(FakeMedia.prototype, "src", {
		...originalLoads,
		set(url) {
			this._src = url; // the metadata never arrives
		},
		configurable: true,
	});
	try {
		assert.equal(await runClock(spawnOutgoing(runtime.playToken), 10), false, "metadata that never loads");
	} finally {
		Object.defineProperty(FakeMedia.prototype, "src", originalLoads);
	}
	el = FakeMedia.instances.at(-1);
	assert.equal(el.getAttribute("src"), null);
	assert.equal(audio.paused, false, "the old track plays on");
	assert.equal(runtime.outgoing, null);
});

test("spawnOutgoing fails when the old track is too close to its end to align", async () => {
	await playingTrack("almost-over");
	audio.setPosition(59.5, { playing: true });
	assert.equal(await runClock(spawnOutgoing(runtime.playToken)), false);
	assert.equal(audio.paused, false);
	assert.equal(runtime.outgoing, null);
});

test("an overlap whose new track never starts is dropped after the safety time, with the volume restored", async () => {
	await playingTrack("safety");
	assert.equal(await runClock(spawnOutgoing(runtime.playToken)), true);
	const out = runtime.outgoing;
	// 49.6 s of the old track are left, so it is given that long plus a second
	await advance(8000);
	assert.equal(runtime.outgoing, out, "still waiting: the old track has not ended");
	await advance(43_000);
	assert.equal(runtime.outgoing, null);
	assert.equal(runtime.fadeIn, 1);
	assert.equal(audio.volume, 0.8);
	assert.equal(out.el.getAttribute("src"), null);
});

test("an overlap that has been used is not dropped by the safety time", async () => {
	await playingTrack("used");
	assert.equal(await runClock(spawnOutgoing(runtime.playToken)), true);
	const out = runtime.outgoing;
	out.fresh = false; // playTrack() has taken it over
	await advance(60_000);
	assert.equal(runtime.outgoing, out);
	endCrossfade();
});

test("startCrossfade without an overlap just opens the volume", () => {
	runtime.fadeIn = 0;
	startCrossfade();
	assert.equal(runtime.fadeIn, 1);
});

test("startCrossfade ends at once when almost nothing of the old track is left", () => {
	for (const remaining of [0.2, 0]) {
		const out = outgoingWith(remaining);
		startCrossfade();
		assert.equal(runtime.outgoing, null, `${remaining}s left`);
		assert.equal(runtime.fadeIn, 1);
		assert.equal(out.el.getAttribute("src"), null);
	}
});

test("the fade is equal power: the two volumes always add up to the same energy", async () => {
	audio.setPosition(0, { playing: true });
	const out = outgoingWith(10);
	startCrossfade();
	const seen = [];
	for (let i = 0; i < 9; i++) {
		await advance(1000);
		seen.push({ fadeIn: runtime.fadeIn, gain: out.gain, elVolume: out.el.volume, mainVolume: audio.volume });
	}
	for (const s of seen) {
		assert.ok(Math.abs(s.fadeIn ** 2 + s.gain ** 2 - 1) < 1e-9, "sin² + cos² = 1");
		assert.ok(Math.abs(s.elVolume - 0.8 * s.gain) < 1e-9, "the old track is scaled by Spotify's volume");
		assert.ok(Math.abs(s.mainVolume - 0.8 * s.fadeIn) < 1e-9, "so is the new one");
	}
	assert.ok(seen[0].fadeIn < seen[4].fadeIn && seen[4].fadeIn < seen[8].fadeIn, "the new track fades in");
	assert.ok(Math.abs(seen[4].fadeIn - Math.sin((0.5 * Math.PI) / 2)) < 0.01, "halfway at half the time");
});

test("the fade ends with the old track dropped and the new one at full volume", async () => {
	audio.setPosition(0, { playing: true });
	const out = outgoingWith(10);
	startCrossfade();
	await advance(10_100);
	assert.equal(runtime.outgoing, null);
	assert.equal(runtime.fadeIn, 1);
	assert.equal(audio.volume, 0.8);
	assert.equal(out.el.getAttribute("src"), null);
});

test("the fade takes at most twelve seconds, however much of the old track is left", async () => {
	audio.setPosition(0, { playing: true });
	outgoingWith(40);
	startCrossfade();
	await advance(11_800);
	assert.ok(runtime.outgoing, "still fading");
	await advance(400);
	assert.equal(runtime.outgoing, null);
	assert.equal(runtime.fadeIn, 1);
});

test("a pause holds the fade and the old track, and playing again goes on from there", async () => {
	audio.setPosition(0, { playing: true });
	const out = outgoingWith(10);
	startCrossfade();
	await advance(2000);
	const before = runtime.fadeIn;
	assert.ok(before > 0);

	audio.pause(); // Spotify paused and the main player followed
	await advance(3000);
	assert.equal(runtime.fadeIn, before, "the fade did not move");
	assert.equal(out.el.paused, true, "the old track is held too");
	const heldAt = out.el.currentTime;

	audio.setPosition(audio.currentTime, { playing: true });
	await advance(1000);
	assert.equal(out.el.paused, false);
	assert.ok(runtime.fadeIn > before, "the fade goes on");
	assert.ok(out.el.currentTime >= heldAt, "from where the old track was held");
});

test("endCrossfade is safe to call without an overlap", () => {
	runtime.fadeIn = 0;
	endCrossfade();
	assert.equal(runtime.fadeIn, 1);
	assert.equal(runtime.outgoing, null);
});

test("endCrossfade stops the fade timer", async () => {
	audio.setPosition(0, { playing: true });
	const out = outgoingWith(10);
	startCrossfade();
	await advance(500);
	endCrossfade();
	const volume = out.el.volume;
	await advance(5000);
	assert.equal(out.el.volume, volume, "nothing changes the old element any more");
	assert.equal(runtime.fadeIn, 1);
	assert.equal(spotify.calls.length, 0, "and nothing was asked of Spotify");
});
