// Niconico: search sessions (real time, nvapi), playlists, artists' videos, recommendations and display lookup.

import { NICONICO_API, NICONICO_ORIGIN, niconicoJson, niconicoToArtist, niconicoToPlaylist, niconicoToTrack } from "./api.js";
import { pagedSession, toDisplay, uniqueConverter } from "../shared.js";

const PAGE_SIZE = 32; // what the website itself asks for

// A paged session over `read(page)` -> { items, hasNext }; `convert` maps an item or returns null.
function createNiconicoPagedSearch(read, convert) {
	const unique = uniqueConverter(convert);
	let page = 1;
	return pagedSession(
		async () => {
			const { items, hasNext } = await read(page);
			page++; // only after the call worked, so that a failed one can be retried
			return { items: unique(items), done: !hasNext || !items.length };
		},
		{ attempts: 5 }
	);
}

export const createNiconicoSearch = (query) =>
	createNiconicoPagedSearch(
		async (page) => {
			const { data } = await niconicoJson(`${NICONICO_API}/v2/search/video`, { query: { keyword: query, page, pageSize: PAGE_SIZE, sortKey: "hot", sortOrder: "none" } });
			return { items: data?.items ?? [], hasNext: Boolean(data?.hasNext) };
		},
		niconicoToTrack
	);
export const niconicoSearch = (query, limit) => createNiconicoSearch(query).take(limit);

export const createNiconicoArtistSearch = (query) =>
	createNiconicoPagedSearch(
		async (page) => {
			const { data } = await niconicoJson(`${NICONICO_API}/v1/search/user`, { query: { keyword: query, page, pageSize: PAGE_SIZE } });
			return { items: data?.items ?? [], hasNext: Boolean(data?.hasNext) };
		},
		niconicoToArtist
	);

export const createNiconicoPlaylistSearch = (query) =>
	createNiconicoPagedSearch(
		async (page) => {
			const { data } = await niconicoJson(`${NICONICO_API}/v1/search/list`, { query: { keyword: query, page, pageSize: PAGE_SIZE } });
			return { items: data?.items ?? [], hasNext: Boolean(data?.hasNext) };
		},
		niconicoToPlaylist
	);

// The videos of a mylist or a series ("<type>:<number>"), 100 at a time.
export function createNiconicoPlaylistTracks(playlist) {
	const [type, number] = String(playlist.id).split(":");
	return createNiconicoPagedSearch(async (page) => {
		const query = { page, pageSize: 100 };
		if (type === "series") {
			const { data } = await niconicoJson(`${NICONICO_API}/v2/series/${encodeURIComponent(number)}`, { query });
			const items = (data?.items ?? []).map((entry) => entry.video);
			return { items, hasNext: page * 100 < (data?.totalCount ?? 0) };
		}
		const { data } = await niconicoJson(`${NICONICO_API}/v2/mylists/${encodeURIComponent(number)}`, { query });
		const items = (data?.mylist?.items ?? []).map((entry) => entry.video);
		return { items, hasNext: Boolean(data?.mylist?.hasNext) };
	}, niconicoToTrack);
}

// The most viewed videos of a user (what the play button of an artist plays).
export async function niconicoArtistTracks(artist) {
	const { data } = await niconicoJson(`${NICONICO_API}/v3/users/${encodeURIComponent(artist.id)}/videos`, { query: { sortKey: "viewCount", sortOrder: "desc", page: 1, pageSize: 30 } });
	return (data?.items ?? []).map((entry) => niconicoToTrack(entry.essential)).filter(Boolean);
}

// The videos that Niconico lists as related to this one.
export async function niconicoRecommend(track) {
	const { data } = await niconicoJson(`${NICONICO_API}/v1/recommend`, { query: { recipeId: "video_watch_recommendation", site: "nicovideo", videoId: track.id, limit: 20 } });
	return (data?.items ?? []).map((entry) => niconicoToTrack(entry.content ?? entry.video ?? entry)).filter(Boolean);
}

export const niconicoOpenUrl = (track) => track.url || `${NICONICO_ORIGIN}/watch/${track.id}`;
export const niconicoOpenArtistUrl = (artist) => artist.url || null;
export const niconicoOpenPlaylistUrl = (playlist) => playlist.url || null;

export async function niconicoFetchDisplay(id) {
	const { data } = await niconicoJson(`${NICONICO_API}/v1/videos`, { query: { watchIds: id } });
	const entry = (data?.items ?? []).find((item) => item.watchId === id) ?? data?.items?.[0];
	const video = entry?.video;
	if (!video?.title) return null;
	const track = niconicoToTrack({ ...video, isPaymentRequired: false });
	if (!track) return null;
	return { ...toDisplay(track), album: "" };
}
