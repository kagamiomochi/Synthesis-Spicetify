// Making a placeholder for a track, and saving it to a playlist.

import { t } from "../i18n/index.js";
import { recentlyDeleted } from "./cleanup.js";
import { findIndexedUri, getPlaceholderDir, knownSeconds, pickLocalUri, waitForLocalUri } from "./folder.js";
import { makeSilentMp3 } from "./mp3.js";
import { placeholderAlbum, placeholderArtist, placeholderName, placeholderTitle } from "./tags.js";
import { trackKey } from "../playback/audio-cache.js";
import { displayInfo, displayInfoOf, placeholderTracks, rememberSaved, snapshotTrack } from "../playback/saved.js";
import { providers } from "../providers/index.js";

// ---- Placeholder registry: making a placeholder for a track, and saving it to a playlist ----

export const placeholderJobs = new Map(); // track key -> promise of a placeholder that is being made

async function makePlaceholder(track) {
	const key = placeholderTitle(track);
	const artist = placeholderArtist(track);
	const album = placeholderAlbum(track);
	const name = placeholderName(track);
	const base = Math.max(1, Math.round((track.durationMs || 180000) / 1000));
	const { uri: expected, seconds } = pickLocalUri(track, knownSeconds(track) ?? base);

	// A placeholder that Spotify already lists is reused as it is. No file access is needed then.
	// (a file that the cleanup deleted may still be listed for a while, so it is written again)
	let uri = recentlyDeleted.has(key) ? null : await findIndexedUri(expected, { album, seconds });
	if (!uri) {
		const dir = await getPlaceholderDir();
		// The file name does not matter to Spotify (the URI comes from the tags), and holds no song text. It
		// is made of the key and the length (the cleanup only touches files named like this).
		const handle = await dir.getFileHandle(`${key}-${seconds}.v2.mp3`, { create: true });
		const writable = await handle.createWritable();
		await writable.write(makeSilentMp3({ artist, album, title: name, seconds }));
		await writable.close();
		recentlyDeleted.delete(key);
		uri = await waitForLocalUri(expected, { album, seconds });
		if (!uri) throw new Error(t("saveNotIndexed"));
	}

	placeholderTracks.set(uri, snapshotTrack(track));
	// Spotify's rows for the placeholder can show the cover art right away.
	displayInfo.set(key, displayInfoOf(track));
	return uri;
}

// Returns the spotify:local: URI of the track's placeholder, making the file when needed. Call it from a
// click handler without awaiting anything first: the folder dialog needs the click's user gesture.
export function ensurePlaceholder(track) {
	if (!providers[track.provider]?.idPattern.test(track.id)) return Promise.reject(new Error(t("badTrackId")));
	const key = trackKey(track);
	let job = placeholderJobs.get(key);
	if (!job) {
		job = makePlaceholder(track).finally(() => placeholderJobs.delete(key));
		placeholderJobs.set(key, job);
	}
	return job;
}

export async function saveTrackToPlaylist(track, playlist) {
	const uri = await ensurePlaceholder(track);
	await Spicetify.Platform.PlaylistAPI.add(playlist.uri, [uri], { after: "end" });
	rememberSaved(uri, snapshotTrack(track));
}