// Scrobbling: reports the tracks that Synthesis plays to ListenBrainz.
//
// The tracks of this extension (state.current) are reported, and, unless switched off (scrobbleSpotify), Spotify's
// own tracks as well. While one of our tracks is active, Spotify only plays its silent placeholder, which is
// never reported itself.
// A listen counts once the track has really been heard for half its length or 4 minutes, whichever is shorter,
// the rule ListenBrainz and Last.fm both use. Time spent paused, loading or held is not counted.

import { config } from "../config.js";
import { t } from "../i18n/index.js";
import { runtime, state } from "../playback/state.js";
import { trackDurationSec } from "../playback/stream.js";
import { debug, notify } from "../util.js";
import { submitListen } from "./listenbrainz.js";
import { isRepeatJump, isTooShort, neededSeconds, tickSeconds } from "./rules.js";

const TICK_MS = 1000;
const MAX_PENDING = 50; // listens kept for a retry
const RETRY_MS = 60000;

let session = null; // { key (see currentSource), track, startedAt (epoch s), played (s), listened, progress }
let lastTick = 0;
const pending = []; // finished listens that were not delivered yet (memory only): { track, listenedAt }
let retryAt = 0; // no delivery is tried before this time
let flushing = false;
let authFailed = false; // the token was refused: nothing is sent until the settings change

const scrobbleable = (track) => Boolean(track?.title && track.artists?.length);

// The settings changed (switch or token): a refused token gets another chance.
export function scrobbleConfigChanged() {
	authFailed = false;
	retryAt = 0;
}

function reportResult(result, what, track) {
	if (result === "unauthorized" && !authFailed) {
		authFailed = true;
		notify(t("scrobbleAuthFailed"), true);
	}
	debug("scrobble", `${what} "${track.title}": ${result}`);
}

async function flush() {
	if (flushing || !pending.length || authFailed || Date.now() < retryAt) return;
	flushing = true;
	try {
		while (pending.length && !authFailed) {
			const { track, listenedAt } = pending[0];
			const result = await submitListen("single", track, listenedAt);
			if (result === "retry") {
				retryAt = Date.now() + RETRY_MS;
				debug("scrobble", `listen "${track.title}" not delivered, ${pending.length} waiting`);
				return;
			}
			pending.shift();
			reportResult(result, "listen", track);
		}
	} finally {
		flushing = false;
	}
}

// How long the track has to be heard before it counts (see rules.js).
function neededFor(track) {
	return neededSeconds(track.durationMs > 0 ? track.durationMs / 1000 : trackDurationSec());
}

// What is playing right now, or null: { key, track, started, counting, progress }
//   key       identifies one play of a track (a new one means a new listen)
//   started   the track has begun to play (a "now playing" is due)
//   counting  sound is heard right now (its time counts)
//   progress  position in seconds, only for Spotify's own tracks (tells a repeat apart)
function currentSource() {
	if (state.current && state.status !== "idle") {
		const counting = state.status === "playing" && !runtime.player.paused && !runtime.player.ended && !state.holding;
		return { key: `s:${runtime.playToken}`, track: state.current, started: state.status === "playing", counting };
	}
	if (!config.scrobbleSpotify) return null;
	const item = Spicetify.Player.data?.item;
	if (!item?.uri?.startsWith("spotify:track:")) return null; // not a track (an episode, an ad, a local file)
	const track = {
		provider: "spotify",
		id: item.uri.split(":")[2],
		title: item.name,
		artists: (item.artists || []).map((artist) => artist.name).filter(Boolean),
		album: item.album?.name || "",
		durationMs: item.duration?.milliseconds ?? 0,
	};
	const playing = Spicetify.Player.isPlaying();
	return { key: item.uri, track, started: playing, counting: playing, progress: (Spicetify.Player.getProgress() || 0) / 1000 };
}

function begin(key, track) {
	session = { key, track, startedAt: Math.floor(Date.now() / 1000), played: 0, listened: false, progress: 0 };
	if (!scrobbleable(track)) {
		session.listened = true; // nothing to report for a track without title or artist
		return;
	}
	if (isTooShort(track.durationMs > 0 ? track.durationMs / 1000 : 0)) {
		session.listened = true;
		return;
	}
	submitListen("playing_now", track).then((result) => reportResult(result, "playing now", track));
}

function tick() {
	const now = performance.now();
	const elapsed = tickSeconds(now - lastTick);
	lastTick = now;

	const source = config.scrobbleEnabled && config.listenbrainzToken && !authFailed ? currentSource() : null;
	if (!source) {
		session = null;
		return;
	}
	// Another track (or the same one again) took over: the old one is dropped, as it did not reach its mark.
	if (session && session.key !== source.key) session = null;
	// Spotify's repeat starts the same track again without a new key: the position jumps back to the start.
	if (session && source.progress !== undefined) {
		if (session.listened && isRepeatJump(session.progress, source.progress)) session = null;
		else session.progress = source.progress;
	}
	flush();
	if (!source.started) return; // loading or paused: nothing is heard
	if (!session) begin(source.key, source.track);
	if (source.progress !== undefined) session.progress = source.progress;

	if (session.listened || !source.counting) return;
	session.played += elapsed;
	if (session.played < neededFor(session.track)) return;
	session.listened = true;
	pending.push({ track: session.track, listenedAt: session.startedAt });
	if (pending.length > MAX_PENDING) pending.shift();
	flush();
}

export function initScrobbler() {
	lastTick = performance.now();
	setInterval(tick, TICK_MS);
}
