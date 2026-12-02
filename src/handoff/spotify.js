// Reading and moving Spotify's player.

import { isPlaceholderItem, startFromPlaceholder } from "./start.js";
import { t } from "../i18n/index.js";
import { isPlaceholderAlbum, keyOfItem } from "../placeholders/tags.js";
import { state } from "../playback/state.js";
import { notify, sleep } from "../util.js";

export function readSpotify() {
	return { uri: Spicetify.Player.data?.item?.uri ?? null };
}

// Moves Spotify to its next or previous item. Spotify is paused on our placeholder at that point, so a
// regular track it lands on has to be started by hand. A placeholder it lands on is picked up by the
// songchange handler.
export function moveSpotify(step) {
	const before = readSpotify().uri;
	state.advancingUntil = Date.now() + 1500;
	if (step === "back") Spicetify.Player.back();
	else Spicetify.Player.next();
	setTimeout(() => {
		if (state.status !== "idle") return; // another placeholder has taken over
		if (readSpotify().uri === before) {
			// Spotify could not move (start or end of its context). Going back then restarts the same
			// placeholder, so restart our track too. Going forward must not, or the last track would
			// repeat forever; just keep Spotify from playing the silent file.
			if (step === "back" && isPlaceholderItem()) startFromPlaceholder();
			else if (Spicetify.Player.isPlaying() && isPlaceholderItem()) Spicetify.Player.pause();
			return;
		}
		if (!Spicetify.Player.isPlaying()) Spicetify.Player.play();
	}, 500);
}

export function reportPlaceholderError(error) {
	if (error?.name === "AbortError") return; // the folder dialog was cancelled
	console.error("[Synthesis Spicetify] could not hand the track to Spotify", error);
	notify(t("playFailed", error?.message || error), true);
}

// True once Spotify's current item is the placeholder. Spotify may spell a local file's URI differently from
// the local files index, so the tags (the key in the album tag) count as well.
export async function waitForSpotifyItem(uri, title, timeoutMs) {
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		const item = Spicetify.Player.data?.item;
		if (item?.uri === uri) return true;
		if (item?.uri?.startsWith("spotify:local:") && isPlaceholderAlbum(item.album?.name) && keyOfItem(item) === title) return true;
		await sleep(100);
	}
	return false;
}

export const LOCAL_FILES_CONTEXT = "spotify:local-files"; // the playback context Spotify uses for local files