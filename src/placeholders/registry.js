// Making a placeholder for a track, and saving it to a playlist.

import { isSpotify } from "../handoff/native.js";
import { t } from "../i18n/index.js";
import { accentColor, coverJpeg, solidPng } from "./accent.js";
import { recentlyDeleted } from "./cleanup.js";
import { coverCandidates } from "./covers.js";
import { findIndexedUri, getPlaceholderDir, knownSeconds, pickLocalUri, setupPlaceholderFolder, waitForLocalUri } from "./folder.js";
import { config } from "../config.js";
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
		// The folder is asked for first: its dialog needs the click's user gesture, which a slow cover download could outlast.
		// Playback that the install check switched on has no folder yet, so the whole setup runs here.
		if (!config.placeholderFolder) {
			const result = await setupPlaceholderFolder();
			if (result === "cancelled" || result === "needsClick" || result === "failed") throw new Error(t("folderSetupIncomplete"));
		}
		const dir = await getPlaceholderDir();
		// The embedded cover is the real one (a square JPEG). When it cannot be read, a plain picture in its accent
		// colour is used, and when even that fails the built-in dark picture.
		const info = displayInfoOf(track);
		const jpeg = await coverJpeg(coverCandidates(track, info));
		let art = jpeg ?? undefined;
		let artMime = jpeg ? "image/jpeg" : undefined;
		if (!art) {
			const accent = await accentColor(info.thumbnail, info.letterbox);
			art = (accent && (await solidPng(accent))) || undefined;
		}
		// The file name does not matter to Spotify (the URI comes from the tags), and holds no song text. It
		// is made of the key and the length (the cleanup only touches files named like this).
		const handle = await dir.getFileHandle(`${key}-${seconds}.mp3`, { create: true });
		const writable = await handle.createWritable();
		await writable.write(makeSilentMp3({ artist, album, title: name, seconds, art, artMime }));
		await writable.close();
		recentlyDeleted.delete(key);
		uri = await waitForLocalUri(expected, { album, seconds });
		if (!uri) throw new Error(t("saveNotIndexed"));
	}

	placeholderTracks.set(uri, snapshotTrack(track));
	// The display details (the row's album text, the takeover) are known right away.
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
	const uri = isSpotify(track) ? track.uri : await ensurePlaceholder(track);
	await Spicetify.Platform.PlaylistAPI.add(playlist.uri, [uri], { after: "end" });
	if (!isSpotify(track)) rememberSaved(uri, snapshotTrack(track));
}