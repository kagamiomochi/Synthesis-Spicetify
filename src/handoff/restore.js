// Restoring the last track at startup.

import { config } from "../config.js";
import { playPlaceholder } from "./actions.js";
import { waitForPlayer } from "./wait.js";
import { isPlaceholderAlbum, keyOfItem, placeholderTitle } from "../placeholders/tags.js";
import { seekSpotify, spotifyPosition } from "../playback/control.js";
import { displayInfo, displayInfoOf, loadLastPlayed, placeholderTracks, snapshotTrack } from "../playback/saved.js";
import { runtime, state } from "../playback/state.js";
import { providers } from "../providers/index.js";
import { debug, sleep } from "../util.js";

const START_WAIT_MS = 3000; // the longest the restore waits for Spotify's player after the start

export let restoreSettled = false; // the start-up restore is over (until then Spotify's own start-up events say nothing)
export let parking = false; // Spotify is being put on the saved position (see parkAt)

// Puts Spotify's clock at a position while it is paused.
export async function parkAt(seconds) {
	parking = true;
	try {
		for (let i = 0; i < 6; i++) {
			state.suppressUntil = Date.now() + 500;
			if (Spicetify.Player.isPlaying()) Spicetify.Player.pause();
			seekSpotify(seconds);
			await sleep(300);
			if (Math.abs(spotifyPosition() - seconds) < 2) {
				if (runtime.pendingResume) runtime.pendingResume.parked = true;
				break;
			}
		}
		debug("restore", "parked", { wanted: seconds, at: spotifyPosition(), playing: Spicetify.Player.isPlaying() });
		// Spotify's own start of the placeholder may still send events: keep it paused until they are over.
		for (let i = 0; i < 4; i++) {
			state.suppressUntil = Date.now() + 500;
			if (Spicetify.Player.isPlaying()) Spicetify.Player.pause();
			await sleep(300);
		}
	} finally {
		parking = false;
	}
}

// The URI Spotify's local file index has for the placeholder of the last track, or null while it is not listed.
async function findRestorableUri(last) {
	const api = Spicetify.Platform?.LocalFilesAPI;
	if (typeof api?.getTracks !== "function") return last.uri;
	try {
		const tracks = (await api.getTracks()) ?? [];
		const title = placeholderTitle(last.track);
		const found =
			tracks.find((track) => track.uri === last.uri) ??
			tracks.find((track) => isPlaceholderAlbum(track.album?.name) && keyOfItem(track) === title);
		return found?.uri ?? null;
	} catch (error) {
		console.warn("[Synthesis Spicetify] local files index not readable", error);
		return null;
	}
}

// Brings back the track of the last session: Spotify is moved onto its placeholder and left paused at the saved
// position. The track itself is only streamed once play is pressed. Nothing is restored while playback is off,
// while something is already playing, or when the placeholder file is gone (the folder dialog needs a click).
export async function restoreLastTrack() {
	try {
		debug("restore", "start", { playbackEnabled: config.playbackEnabled, restoreOnStart: config.restoreOnStart });
		if (!config.restoreOnStart) return debug("restore", "skipped: the setting is off");
		if (!config.playbackEnabled) return debug("restore", "skipped: playback is switched off");
		const last = loadLastPlayed();
		if (!last || !providers[last.track.provider]) return debug("restore", "skipped: no usable record", last);
		// Spotify's player needs a moment after the start: go on as soon as it reports an item (Spotify's own restore of its
		// last session), and after START_WAIT_MS anyway (nothing to restore there). The local files index is polled below.
		await waitForPlayer(() => Boolean(Spicetify.Player.data?.item), START_WAIT_MS);
		let uri = null;
		for (const deadline = Date.now() + 30000; Date.now() < deadline; await sleep(1000)) {
			// isPlaying() is also true while Spotify has no item at all, so only an item that is playing counts.
			const playingItem = Boolean(Spicetify.Player.data?.item) && Spicetify.Player.isPlaying();
			if (playingItem || state.status !== "idle") {
				return debug("restore", "skipped: something is already playing", { item: Spicetify.Player.data?.item?.uri, status: state.status });
			}
			uri = await findRestorableUri(last);
			if (uri) break;
		}
		if (!uri) {
			debug("restore", "the placeholder of the last track is not listed, nothing is restored");
			return;
		}
		const title = placeholderTitle(last.track);
		placeholderTracks.set(uri, snapshotTrack(last.track));
		displayInfo.set(title, displayInfoOf(last.track));
		debug("restore", "placing Spotify on the placeholder", { uri, seconds: last.position });
		runtime.restoreHold = { uri, title, seconds: last.position };
		setTimeout(() => (runtime.restoreHold = null), 10000); // it must not catch a track that is chosen much later
		await playPlaceholder(uri, title);
		debug("restore", "Spotify is on the placeholder", { item: Spicetify.Player.data?.item?.uri, parked: runtime.restoreHold === null });
	} catch (error) {
		runtime.restoreHold = null;
		console.warn("[Synthesis Spicetify] could not restore the last track", error);
	} finally {
		restoreSettled = true;
	}
}