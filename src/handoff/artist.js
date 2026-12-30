// Playing an artist's most popular songs.

import { isSpotify, playSpotify } from "./native.js";
import { dropFill, rememberFill, removeQueued } from "./owned.js";
import { playNow, queuePlaceholder } from "./actions.js";
import { t } from "../i18n/index.js";
import { ensurePlaceholder } from "../placeholders/registry.js";
import { prefetchNextWhenQueued, requirePlayback } from "../playback/control.js";
import { runtime, state } from "../playback/state.js";
import { openArtistInBrowser, providers } from "../providers/index.js";
import { notify } from "../util.js";
import { logWarn } from "../log.js";

// ---- Playing an artist ----
// The play button of an artist plays the artist's most popular songs: the first one now, the others at the end of
// Spotify's queue (after what the user queued before). When they are over, the autoplay of the last song goes on.
// The placeholders are made one at a time, so only as many silent files are written as songs are queued.
const ARTIST_PLAY_LIMIT = 10; // songs of an artist that one press puts into the player and the queue

export async function playArtist(artist) {
	if (isSpotify(artist)) {
		runtime.artistFillToken++;
		void dropFill();
		await playSpotify(artist.uri);
		return;
	}
	if (!requirePlayback()) return;
	const provider = providers[artist.provider];
	if (!provider?.artistTracks) {
		openArtistInBrowser(artist);
		return;
	}
	const token = ++runtime.artistFillToken; // any other play takes a new one, and this press is over
	void dropFill();
	notify(t("artistLoading", artist.name));
	let tracks;
	try {
		tracks = (await provider.artistTracks(artist)).slice(0, ARTIST_PLAY_LIMIT);
	} catch (error) {
		logWarn("could not get the songs of an artist", error);
		if (token === runtime.artistFillToken) notify(t("artistFailed", artist.name), true);
		return;
	}
	if (token !== runtime.artistFillToken) return; // something else was played while the songs were loading
	if (!tracks.length) {
		notify(t("artistNoTracks", artist.name), true);
		return;
	}
	const [first, ...rest] = tracks;
	if (!(await playNow(first, { keepFill: true })) || !rest.length) return;
	let queued = 0;
	for (const track of rest) {
		if (token !== runtime.artistFillToken) return; // the user played something else meanwhile
		try {
			const uri = await ensurePlaceholder(track);
			if (token !== runtime.artistFillToken) return;
			await queuePlaceholder(uri, false);
			if (token !== runtime.artistFillToken) return void removeQueued([uri]);
			rememberFill(uri);
			queued++;
			if (queued === 1 && state.status !== "idle") prefetchNextWhenQueued(uri);
		} catch (error) {
			// One song that cannot be queued must not stop the others.
			logWarn("could not queue a song of an artist", track, error);
		}
	}
	if (token !== runtime.artistFillToken) return;
	notify(queued ? t("artistQueued", queued + 1) : t("artistQueueFailed"), !queued);
}