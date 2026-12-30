// Playing or queueing a whole playlist (or album), filled in a few tracks at a time.

import { config } from "../config.js";
import { playNow, queuePlaceholder } from "./actions.js";
import { isSpotify, playSpotify } from "./native.js";
import { dropFill, rememberFill, removeQueued } from "./owned.js";
import { readSpotify, reportPlaceholderError } from "./spotify.js";
import { t } from "../i18n/index.js";
import { ensurePlaceholder } from "../placeholders/registry.js";
import { trackKey } from "../playback/audio-cache.js";
import { requirePlayback } from "../playback/control.js";
import { userQueueUris } from "../playback/recommend.js";
import { runtime, state } from "../playback/state.js";
import { createTracksOf, providers } from "../providers/index.js";
import { notify } from "../util.js";
import { logError, logWarn } from "../log.js";

// ---- Playlists: playing or queueing a whole playlist without making all of its placeholders ----
// A placeholder is a file that is written to disk and then indexed by Spotify, so making one for every track of
// a long playlist at once would be slow and would fill the folder. Instead the playlist stays a paged source and
// only a few placeholders wait in Spotify's queue ahead of the active track. A timer tops the queue up while
// the playlist plays, and the rest of the playlist is not even requested from the service until it is needed.
// To Spotify this is the same as a user who adds the tracks one after another, so skipping, the queue view and
// the recommendation logic (which stays out of the way while the user's queue has items) work as they do.
const PLAYLIST_AHEAD = 2; // placeholders of the playlist kept in Spotify's queue
const PLAYLIST_TICK_MS = 2000;
const PLAYLIST_SETTLE_MS = 1500; // Spotify's queue needs a moment to show what was just added
const PLAYLIST_GRACE_MS = 20000; // a session of which nothing plays or waits ends after this long
let playlistSession = null; // the playlist that is being fed into the queue, or null

function startPlaylistSession(playlist) {
	const source = createTracksOf(playlist);
	if (!source) {
		notify(t("playlistUnsupported", providers[playlist.provider]?.label ?? playlist.provider), true);
		return null;
	}
	// A new playlist replaces the old session; what the old one already queued stays queued.
	playlistSession = {
		source,
		token: ++runtime.artistFillToken, // any other play takes a new one (see playNow), which ends this session
		uris: new Set(), // placeholders this session put into the queue
		keys: new Set(), // keys of the tracks of this session that were handed out (see trackKey)
		queued: 0,
		consumed: 0, // queued placeholders that have become the active one
		lastUri: null,
		exhausted: false,
		busy: false,
		failures: 0,
		settleUntil: 0,
		since: Date.now()
	};
	return playlistSession;
}

// Keeps PLAYLIST_AHEAD placeholders of the session in Spotify's queue. Called by a timer and after a start.
async function topUpPlaylist() {
	const session = playlistSession;
	if (!session) return;
	if (session.token !== runtime.artistFillToken) {
		playlistSession = null; // something else was played (a track, an artist, another playlist): this one is over
		return;
	}
	if (session.busy || !config.playbackEnabled) return;
	const live = () => playlistSession === session && session.token === runtime.artistFillToken;
	const upcoming = Spicetify.Queue?.nextTracks;
	if (!Array.isArray(upcoming)) return; // the queue API is internal: without it nothing can be counted
	// A queued placeholder of the session that has become the active one is used up.
	if (state.placeholderUri !== session.lastUri) {
		session.lastUri = state.placeholderUri;
		if (session.uris.has(state.placeholderUri)) session.consumed++;
	}
	const ahead = userQueueUris().filter((uri) => session.uris.has(uri)).length;
	const playing = state.status !== "idle" && Boolean(state.current) && session.keys.has(trackKey(state.current));
	if (!playing && ahead === 0 && (session.exhausted || Date.now() - session.since > PLAYLIST_GRACE_MS)) {
		playlistSession = null; // played to the end, or the user moved on
		return;
	}
	if (session.exhausted || Date.now() < session.settleUntil) return;
	session.busy = true;
	try {
		let have = ahead;
		// The second condition stops a queue that does not report what was added from running away with the playlist.
		while (have < PLAYLIST_AHEAD && session.queued - session.consumed < PLAYLIST_AHEAD * 2) {
			const [track] = await session.source.take(1);
			if (!live()) return; // replaced or ended while waiting
			if (!track) {
				session.exhausted = true;
				break;
			}
			const uri = await ensurePlaceholder(track);
			if (!live()) return;
			await queuePlaceholder(uri, false);
			if (session.replaceable) {
				if (!live()) return void removeQueued([uri]);
				rememberFill(uri);
			}
			session.uris.add(uri);
			session.keys.add(trackKey(track));
			session.queued++;
			have++;
			session.settleUntil = Date.now() + PLAYLIST_SETTLE_MS;
			session.since = Date.now();
		}
		session.failures = 0;
	} catch (error) {
		if (playlistSession !== session) return;
		logWarn("could not queue the next track of the playlist", error);
		// A track that failed is not asked for again (it was taken from the source), so a bad one is skipped.
		if (error?.name === "AbortError" || ++session.failures >= 3) {
			playlistSession = null;
			reportPlaceholderError(error);
		}
	} finally {
		session.busy = false;
	}
}

// Plays a playlist from its first track and keeps the queue topped up behind it. The first track is made right
// after one request for the first page; the folder dialog, if it is ever needed, still has the click's gesture
// then (it lasts a few seconds), and it is only needed until a placeholder folder has been chosen.
export async function playPlaylist(playlist) {
	if (isSpotify(playlist)) {
		runtime.artistFillToken++;
		void dropFill();
		await playSpotify(playlist.uri);
		return;
	}
	if (!requirePlayback()) return;
	const session = startPlaylistSession(playlist);
	if (!session) return;
	session.replaceable = true; // played, not queued: dropped when something else is played
	void dropFill();
	try {
		const [first] = await session.source.take(1);
		if (playlistSession !== session) return;
		if (!first) {
			playlistSession = null;
			notify(t("playlistEmpty"), true);
			return;
		}
		session.keys.add(trackKey(first));
		// keepFill: this play belongs to the playlist, so it must not end the session that was just started.
		if (!(await playNow(first, { keepFill: true }))) {
			if (playlistSession === session) playlistSession = null;
			return; // playNow has already told the user why
		}
	} catch (error) {
		if (playlistSession === session) playlistSession = null;
		logError("could not start the playlist", error);
		notify(t("playFailed", error?.message || error), true);
		return;
	}
	topUpPlaylist().catch((error) => logWarn("playlist top-up failed", error));
}

// Puts a playlist behind what is queued, a few tracks at a time. With nothing playing it starts instead.
export async function queuePlaylist(playlist) {
	if (!requirePlayback()) return;
	if (!readSpotify().uri && state.status === "idle") return playPlaylist(playlist);
	if (!startPlaylistSession(playlist)) return;
	notify(t(playlist.isAlbum ? "albumQueued" : "playlistQueued", playlist.name));
	topUpPlaylist().catch((error) => logWarn("playlist top-up failed", error));
}
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initPlaylist() {
	setInterval(() => {
		topUpPlaylist().catch((error) => logWarn("playlist top-up failed", error));
	}, PLAYLIST_TICK_MS);
}
