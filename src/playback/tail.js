// Spotify's crossfade makes it switch to the next item some seconds before the end of the current one. The
// placeholder is silent, so the real audio of the old track would be cut off at that moment. Instead the new
// item is held (paused) until the audio of the old track has played to its end, then it is started as usual.

import { readSpotify } from "../handoff/spotify.js";
import { endCrossfade, spawnOutgoing } from "./crossfade.js";
import { runtime, state } from "./state.js";
import { trackDurationSec } from "./stream.js";
import { debug, sleep } from "../util.js";

const MAX_TAIL_S = 15; // Spotify's longest crossfade is 12 seconds
const MIN_TAIL_S = 0.5; // less than this is not worth holding
const USER_SKIP_MS = 1500; // a skip we triggered ourselves within this time is not a crossfade
const WAIT_GRACE_MS = 3000; // how much longer than the expected remaining time the audio is waited for
const POLL_MS = 100;

// Seconds of audio that are left when Spotify switched away from `prevUri` too early, or 0 when the switch
// should be followed at once (our track was not playing, a skip we caused, or it is the natural end).
export function tailLeft(prevUri) {
	if (state.status !== "playing" || !state.current || prevUri !== state.placeholderUri) return 0;
	if (Date.now() < state.advancingUntil || Date.now() - runtime.userSkipAt < USER_SKIP_MS) return 0;
	const player = runtime.player;
	const duration = trackDurationSec();
	if (player.ended || player.paused || !(duration > 0)) return 0;
	const left = duration - player.currentTime;
	const hold = left > MIN_TAIL_S && left <= MAX_TAIL_S;
	debug("tail", `Spotify switched with ${left.toFixed(1)}s of ${duration.toFixed(1)}s left: ${hold ? "holding" : "following at once"}`);
	return hold ? left : 0;
}

// Spotify has switched to `nextUri` early. The old track's tail goes on in a second element and onDone starts the
// new track over it (a crossfade). When that is not possible, Spotify is kept paused on `nextUri` until the audio
// has ended and onDone is called then. Anything that changes the situation meanwhile (another track, a skip, the
// track being closed) drops it without calling onDone.
export async function holdTail(nextUri, left, onDone) {
	const token = runtime.playToken;
	debug("tail", `Spotify switched ${left.toFixed(1)}s early (crossfade?)`);
	// While the tail plays, nothing but onDone may start nextUri: a start from outside (watch.js) takes a new
	// playToken, which drops the second element and cuts the old audio off.
	state.tailHold = nextUri;
	try {
		state.suppressUntil = Date.now() + 500; // our own pause must not look like a user action
		Spicetify.Player.pause();
		if (await spawnOutgoing(token)) {
			if (token !== runtime.playToken || readSpotify().uri !== nextUri) {
				endCrossfade();
				return;
			}
			onDone();
			return;
		}
		if (token !== runtime.playToken) return;
		debug("tail", "no overlap possible: waiting for the audio to end");
		const deadline = Date.now() + left * 1000 + WAIT_GRACE_MS;
		while (Date.now() < deadline) {
			await sleep(POLL_MS);
			if (token !== runtime.playToken || state.status === "idle" || readSpotify().uri !== nextUri) return;
			const player = runtime.player;
			if (player.ended || player.currentTime >= trackDurationSec() - 0.1) break;
		}
		if (token !== runtime.playToken || state.status === "idle" || readSpotify().uri !== nextUri) return;
		onDone();
	} finally {
		if (state.tailHold === nextUri) state.tailHold = null;
	}
}
