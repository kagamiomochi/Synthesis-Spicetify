// Overlaps the end of the old track with the start of the new one. Spotify decides when (its crossfade setting
// makes it switch to the next item early, see tail.js). The audio is ours, so the overlap is made here: the old
// track's last seconds go on playing from its finished download in a second audio element while they fade
// out, and the new track on the main player fades in.

import { peekAudioUrl, trackKey } from "./audio-cache.js";
import { syncVolume } from "./events.js";
import { audio, runtime, state } from "./state.js";
import { debug, sleep } from "../util.js";

const MAX_FADE_S = 12; // Spotify's longest crossfade
const TICK_MS = 50;
const READY_TIMEOUT_MS = 1500; // loading and seeking the second element
const SEEK_LEAD_S = 0.3; // the second element is started this far ahead and the main audio is waited for
const SAFETY_MS = 8000; // an overlap whose new track never started is dropped after this

function disposeElement(el) {
	el.pause();
	el.removeAttribute("src");
	el.load();
}

// Resolves true when the event fires, false when the time runs out.
function once(el, name, ms) {
	return new Promise((resolve) => {
		const finish = (ok) => {
			clearTimeout(timer);
			el.removeEventListener(name, onEvent);
			resolve(ok);
		};
		const onEvent = () => finish(true);
		const timer = setTimeout(() => finish(false), ms);
		el.addEventListener(name, onEvent, { once: true });
	});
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
// download is not complete, the Web Audio engine is playing, or the element did not get ready in time.
export async function spawnOutgoing(token) {
	const track = state.current;
	if (!track || runtime.player !== audio || audio.paused || audio.ended) return false;
	const url = peekAudioUrl(track);
	if (!url) return false;
	const el = new Audio();
	el.preload = "auto";
	el.src = url;
	const fail = () => {
		disposeElement(el);
		return false;
	};
	if (!(await once(el, "loadedmetadata", READY_TIMEOUT_MS)) || token !== runtime.playToken) return fail();
	const target = audio.currentTime + SEEK_LEAD_S;
	if (!(target < el.duration - 0.2)) return fail();
	el.currentTime = target;
	if (!(await once(el, "seeked", READY_TIMEOUT_MS))) return fail();
	// The main audio kept playing meanwhile: start the second element at the moment it reaches the same position.
	const deadline = Date.now() + READY_TIMEOUT_MS;
	while (audio.currentTime < el.currentTime && Date.now() < deadline) await sleep(5);
	if (token !== runtime.playToken || audio.paused || audio.ended) return fail();
	el.volume = audio.volume;
	el.muted = audio.muted;
	const started = el.play();
	audio.pause();
	try {
		await started;
	} catch {
		audio.play().catch(() => {});
		return fail();
	}
	const out = { el, key: trackKey(track), gain: 1, fresh: true, timer: null, safety: null };
	// The new track must stay silent until its fade-in starts (startCrossfade).
	out.safety = setTimeout(() => {
		if (runtime.outgoing === out && out.fresh) endCrossfade();
	}, SAFETY_MS);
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
