// Spotify's own tracks, artists, albums and playlists among our results. They need no placeholder:
// Spotify plays and shows them itself.

import { logWarn } from "../log.js";
import { t } from "../i18n/index.js";
import { runtime } from "../playback/state.js";
import { notify } from "../util.js";

export const isSpotify = (item) => item?.provider === "spotify";

export async function playSpotify(uri) {
	runtime.pendingResume = null;
	runtime.localStartUri = null;
	try {
		await Spicetify.Player.playUri(uri);
		return true;
	} catch (error) {
		logWarn("could not play on Spotify", error);
		notify(t("playFailed", error?.message || String(error)), true);
		return false;
	}
}

// "spotify:album:<id>" -> the client's page "/album/<id>"
export function openSpotifyPage(uri) {
	const [, type, id] = String(uri).split(":");
	Spicetify.Platform.History.push(`/${type}/${id}`);
}
