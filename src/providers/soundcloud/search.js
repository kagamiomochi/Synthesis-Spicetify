// SoundCloud: search sessions, playlists, albums, recommendations and display lookup.

import { t } from "../../i18n/index.js";
import { SOUNDCLOUD_API, soundcloudCall, soundcloudCover, soundcloudToArtist, soundcloudToTrack } from "./api.js";
import { debug } from "../../util.js";

// A paged search of one api-v2 endpoint (search/tracks, search/users); `convert` maps an item or returns null.
function createSoundcloudPagedSearch(path, convert, query) {
	const seen = new Set();
	let buffer = [];
	let next = null; // next_href of the last page
	let started = false;
	let done = false;

	async function fillBuffer() {
		const page = started
			? await soundcloudCall(next)
			: await soundcloudCall(`${SOUNDCLOUD_API}/${path}`, { q: query, limit: 20, linked_partitioning: 1 });
		started = true;
		next = page?.next_href || null;
		const items = page?.collection ?? [];
		if (!next || !items.length) done = true;
		for (const item of items) {
			const converted = convert(item);
			if (!converted || seen.has(converted.id)) continue;
			seen.add(converted.id);
			buffer.push(converted);
		}
	}

	return {
		get hasMore() {
			return buffer.length > 0 || !done;
		},
		async take(count) {
			// A page can be entirely unplayable or duplicates, so allow a few fetches before giving up.
			for (let attempt = 0; attempt < 5 && buffer.length < count && !done; attempt++) await fillBuffer();
			return buffer.splice(0, count);
		},
	};
}

export const createSoundcloudSearch = (query) => createSoundcloudPagedSearch("search/tracks", soundcloudToTrack, query);
export const createSoundcloudArtistSearch = (query) => createSoundcloudPagedSearch("search/users", soundcloudToArtist, query);
export const soundcloudSearch = (query, limit) => createSoundcloudSearch(query).take(limit);

// An api-v2 playlist (or album) object as a playlist of this extension, or null for anything else.
function soundcloudToPlaylist(item) {
	if (!item || (item.kind && item.kind !== "playlist") || !item.id || !item.title) return null;
	const cover = item.artwork_url || item.user?.avatar_url || "";
	const count = item.track_count ? t("playlistTracks", item.track_count) : "";
	return {
		provider: "soundcloud",
		id: String(item.id),
		name: String(item.title),
		detail: [item.user?.username, count].filter(Boolean).join(" \u00b7 "),
		author: item.user?.username || "",
		count,
		thumbnail: soundcloudCover(cover),
		url: item.permalink_url || ""
	};
}

export const createSoundcloudPlaylistSearch = (query) => createSoundcloudPagedSearch("search/playlists", soundcloudToPlaylist, query);

// An api-v2 album: a playlist object that SoundCloud marks as an album, opened and played like a playlist.
function soundcloudToAlbum(item) {
	const playlist = soundcloudToPlaylist(item);
	if (!playlist) return null;
	const year = String(item.release_date || item.published_at || "").slice(0, 4);
	return { ...playlist, isAlbum: true, year: /^[12]\d{3}$/.test(year) ? year : "" };
}

export const createSoundcloudAlbumSearch = (query) => createSoundcloudPagedSearch("search/albums", soundcloudToAlbum, query);

// The tracks of one playlist or album (take(n), hasMore): SoundCloud serves both from the same endpoint. The object
// names every track but only holds the first ones in full; the others are bare { id } entries, looked up in
// batches as they are needed.
export function createSoundcloudPlaylistTracks(playlist) {
	const BATCH = 30;
	const known = new Map(); // track ID -> api-v2 track object
	const buffer = [];
	let ids = null; // the IDs of all tracks, in order
	let position = 0;
	return {
		get hasMore() {
			return buffer.length > 0 || !ids || position < ids.length;
		},
		async take(count) {
			if (!ids) {
				const data = await soundcloudCall(`${SOUNDCLOUD_API}/playlists/${encodeURIComponent(playlist.id)}`, {});
				ids = [];
				for (const item of data?.tracks ?? []) {
					if (!item?.id) continue;
					ids.push(String(item.id));
					if (item.title) known.set(String(item.id), item);
				}
			}
			while (buffer.length < count && position < ids.length) {
				const batch = ids.slice(position, position + BATCH);
				const missing = batch.filter((id) => !known.has(id));
				if (missing.length) {
					const list = await soundcloudCall(`${SOUNDCLOUD_API}/tracks`, { ids: missing.join(",") });
					for (const item of Array.isArray(list) ? list : []) if (item?.id) known.set(String(item.id), item);
				}
				position += batch.length; // only after the lookup worked, so a failed call can be retried
				buffer.push(...batch.map((id) => soundcloudToTrack(known.get(id))).filter(Boolean));
			}
			return buffer.splice(0, count);
		}
	};
}

// The tracks SoundCloud lists as related to this one (the "Related tracks" of its web player).
export async function soundcloudRecommend(track) {
	const page = await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${encodeURIComponent(track.id)}/related`, { limit: 20, linked_partitioning: 1 });
	return (page?.collection ?? []).map(soundcloudToTrack).filter(Boolean);
}

// The tracks of a SoundCloud user, most popular first (the "Popular tracks" of the profile). When that list is
// not available, the user's tracks in the order SoundCloud returns them.
export async function soundcloudArtistTracks(artist) {
	const query = { limit: 30, linked_partitioning: 1 };
	const base = `${SOUNDCLOUD_API}/users/${encodeURIComponent(artist.id)}`;
	let tracks = [];
	try {
		tracks = ((await soundcloudCall(`${base}/toptracks`, query))?.collection ?? []).map(soundcloudToTrack).filter(Boolean);
	} catch (error) {
		if (error?.status !== 404) throw error;
		debug("artist", `soundcloud: no popular tracks for ${artist.id}, using all tracks`);
	}
	if (!tracks.length) tracks = ((await soundcloudCall(`${base}/tracks`, query))?.collection ?? []).map(soundcloudToTrack).filter(Boolean);
	return tracks;
}
export const soundcloudOpenUrl = (track) => track.url || null;
export const soundcloudOpenArtistUrl = (artist) => artist.url || null;
export const soundcloudOpenPlaylistUrl = (playlist) => playlist.url || null;

export async function soundcloudFetchDisplay(id) {
	const item = await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${encodeURIComponent(id)}`);
	if (!item?.title) return null;
	const track = soundcloudToTrack({ ...item, policy: "ALLOW", streamable: true });
	return { title: track.title, artist: track.artists.join(", "), album: track.album, thumbnail: track.thumbnail, letterbox: false };
}