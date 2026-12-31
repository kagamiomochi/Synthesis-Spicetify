// Overlaps the end of the old track with the start of the new one. Spotify decides when (its crossfade setting
// makes it switch to the next item early, see tail.js). The audio is ours, so the overlap is made here: the old
// track's last seconds go on playing from its finished download in a second audio element while they fade
// out, and the new track on the main player fades in.

import { alignSecondElement, once } from "./align.js";
import { peekAudioUrl, trackKey } from "./audio-cache.js";
import { releaseAudioElement, routeAudioElement } from "./equalizer.js";
import { syncVolume } from "./events.js";
import { audio, runtime, state } from "./state.js";
import { debug } from "../util.js";

const MAX_FADE_S = 12; // Spotify's longest crossfade
const TICK_MS = 50;
const READY_TIMEOUT_MS = 1500; // loading the second element
const SAFETY_MS = 8000; // an overlap whose new track never started is dropped after this (or when the old track has ended, if later)
const startLatency = { s: 0.06 }; // seconds from play() to the first sample of the second element, learned (see align.js)

function disposeElement(el) {
	releaseAudioElement(el);
	el.pause();
	el.removeAttribute("src");
	el.load();
}

// Ends the overlap (or drops one that did not start): the second element is closed and the volume is back to normal.
export function endCrossfade() {
	const out = runtime.outgoing;
	runtime.outgoing = null;
	runtime.fadeIn = 1;
	if (out) {
		clearInterval(out.timer);
		clearTimeout(out.safety);
		disposeElement(out.el);
	}
	syncVolume();
}

// Moves the playing old track to a second audio element, from its finished download. Resolves true when it plays
// from there (the main audio is paused and silenced for the new track), false when that was not possible: the
// download is not complete, the Web Audio engine is playing, or the element did not get ready in time. The main
// audio keeps playing until the second element is aligned with it, so a failure leaves the old track untouched.
export async function spawnOutgoing(token) {
	const track = state.current;
	if (!track || runtime.player !== audio || audio.paused || audio.ended) return false;
	const url = peekAudioUrl(track);
	if (!url) return false;
	const el = new Audio();
	el.preload = "auto";
	el.muted = true; // silent until it takes over
	el.src = url;
	routeAudioElement(el); // follow the same equalizer as the main audio, when one is active
	const fail = (why) => {
		debug("crossfade", `no overlap: ${why}`);
		disposeElement(el);
		return false;
	};
	if (!(await once(el, "loadedmetadata", READY_TIMEOUT_MS)) || token !== runtime.playToken) return fail("second element not ready");
	const offset = await alignSecondElement(audio, el, { isStale: () => token !== runtime.playToken, latency: startLatency });
	if (offset === null || token !== runtime.playToken || audio.paused || audio.ended) return fail("could not align");
	// Both play the same position now: the second element becomes audible and the main audio stops in the same turn.
	el.volume = audio.volume;
	el.muted = audio.muted;
	audio.pause();
	debug("crossfade", `hand-over at ${el.currentTime.toFixed(2)}s, offset ${(offset * 1000).toFixed(0)} ms`);
	const out = { el, key: trackKey(track), gain: 1, fresh: true, timer: null, safety: null };
	// The new track must stay silent until its fade-in starts (startCrossfade). If it never starts, the old track
	// is let play to its end before the element is dropped.
	const safetyMs = Math.max(SAFETY_MS, (el.duration - el.currentTime) * 1000 + 1000);
	out.safety = setTimeout(() => {
		if (runtime.outgoing === out && out.fresh) endCrossfade();
	}, safetyMs);
	runtime.outgoing = out;
	runtime.fadeIn = 0;
	syncVolume();
	return true;
}

// The new track is playing: fade it in and the old one out over what is left of the old track.
export function startCrossfade() {
	const out = runtime.outgoing;
	if (!out) {
		runtime.fadeIn = 1;
		return;
	}
	const remaining = out.el.duration - out.el.currentTime;
	if (out.el.ended || !(remaining > 0.3)) {
		endCrossfade();
		return;
	}
	const total = Math.min(remaining, MAX_FADE_S);
	let elapsed = 0;
	debug("crossfade", `fading over ${total.toFixed(1)}s`);
	clearTimeout(out.safety);
	out.timer = setInterval(() => {
		if (runtime.outgoing !== out) return;
		// A pause (Spotify's, followed by the main player) holds the old track and the fade as well.
		if (runtime.player.paused) {
			if (!out.el.paused) out.el.pause();
			return;
		}
		if (out.el.paused && !out.el.ended) out.el.play().catch(() => {});
		elapsed += TICK_MS / 1000;
		const t = Math.min(1, elapsed / total);
		runtime.fadeIn = Math.sin((t * Math.PI) / 2); // equal power: the sum of the two stays level
		out.gain = Math.cos((t * Math.PI) / 2);
		try {
			out.el.volume = Math.min(1, Math.max(0, Spicetify.Player.getVolume())) * out.gain;
			out.el.muted = Spicetify.Player.getMute();
		} catch {
			// ignore
		}
		syncVolume();
		if (t >= 1 || out.el.ended) endCrossfade();
	}, TICK_MS);
}
