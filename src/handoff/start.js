// Spotify started a placeholder: the extension takes over and streams the real track.

import { dropPendingRecommendation, forgetFill } from "./owned.js";
import { parkAt, parking } from "./restore.js";
import { t } from "../i18n/index.js";
import { isPlaceholderAlbum, keyOfItem, parsePlaceholderItem } from "../placeholders/tags.js";
import { playTrack, requirePlayback, spotifyPosition } from "../playback/control.js";
import { displayInfo, placeholderTracks, savedTracks } from "../playback/saved.js";
import { runtime, state } from "../playback/state.js";
import { providers } from "../providers/index.js";
import { debug, notify } from "../util.js";

// ---- Spotify started a placeholder ----
export function isPlaceholderItem() {
	const item = Spicetify.Player.data?.item;
	if (!item?.uri?.startsWith("spotify:local:")) return false;
	return Boolean(savedTracks[item.uri]) || isPlaceholderAlbum(item.album?.name);
}

// Spotify just started a placeholder. Pause it (keeping its session, so that the queue or playlist can
// move on afterwards) and stream the real track instead.
export async function startFromPlaceholder() {
	const item = Spicetify.Player.data?.item;
	const uri = item?.uri;
	if (!uri || (state.status !== "idle" && uri === state.placeholderUri)) return; // already handling it
	if (parking) return; // the restored placeholder is being parked: Spotify's own start events are not a play press
	state.suppressUntil = Date.now() + 500; // our own pause must not look like a user action
	Spicetify.Player.pause();

	// The placeholder of the track from the last session: leave Spotify paused at the saved position. Nothing is
	// downloaded until play is pressed, which comes back here and continues from where Spotify's clock is.
	if (runtime.restoreHold && (uri === runtime.restoreHold.uri || keyOfItem(item) === runtime.restoreHold.title)) {
		const { seconds } = runtime.restoreHold;
		runtime.restoreHold = null;
		debug("restore", "parking Spotify", { uri, seconds });
		runtime.pendingResume = { uri, seconds, parked: false };
		parkAt(seconds, uri);
		return;
	}
	// Continue where Spotify's clock was parked (the user may have moved it); when parking did not succeed, at the saved position.
	const resume = runtime.pendingResume?.uri === uri ? runtime.pendingResume : null;
	const resumeAt = resume ? (resume.parked ? spotifyPosition() : resume.seconds) : 0;
	debug("restore", "start from placeholder", { resumeAt, resumed: Boolean(resume) });
	runtime.pendingResume = null;

	let track = savedTracks[uri] ?? placeholderTracks.get(uri);
	// No stored mapping (for example the extension data was cleared): the album tag names the service and the ID,
	// and playback only needs those. The title and artist tags are the real ones.
	const parsed = track ? null : parsePlaceholderItem(item);
	if (!track && !parsed) return; // not one of our placeholders
	const itemKey = keyOfItem(item);
	const known = track ?? (parsed && { provider: parsed.provider.id, id: parsed.id });
	if (!requirePlayback(known)) return;
	if (known && !providers[known.provider]) {
		notify(t("playFailed", known.provider), true);
		return;
	}

	if (!track) {
		// Display details are missing: the tags of the placeholder hold them.
		const info = displayInfo.get(itemKey);
		const tagArtists = (item.artists ?? []).map((artist) => artist.name).filter(Boolean);
		track = {
			provider: parsed.provider.id,
			id: parsed.id,
			title: info?.title || item.name,
			artists: info?.artist ? [info.artist] : tagArtists,
			album: "",
			durationMs: item.duration?.milliseconds ?? 0,
			thumbnail: info?.thumbnail || "",
		};
	}
	if (Spicetify.Player.data?.item?.uri !== uri) return; // Spotify moved on while we were searching

	state.placeholderUri = uri;
	forgetFill(uri);
	void dropPendingRecommendation(uri);
	// Started on its own in the Local Files context, or it is the recommendation that was queued: either way a
	// recommendation follows. A track that comes from a playlist or from the user's queue keeps that order.
	state.autoChain = uri === runtime.localStartUri || uri === runtime.pendingAuto;
	if (uri === runtime.localStartUri) runtime.localStartUri = null;
	if (uri === runtime.pendingAuto) runtime.pendingAuto = null;
	state.holding = true; // Spotify stays paused on the placeholder until the audio is ready (see releaseClock)
	playTrack({ ...track }, resumeAt);
}