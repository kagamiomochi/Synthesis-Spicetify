// YouTube Music: search sessions, artists, playlists, albums, recommendations and display lookup.

import { curlFetch } from "../../net/curl.js";
import { getInnertube, normalizeText, resizeThumbnail } from "./client.js";
import { debug } from "../../util.js";

// The thumbnail of a result as a URL at the size this extension uses (YouTube lists them smallest first).
const thumbnailOf = (thumbs) => resizeThumbnail(thumbs[thumbs.length - 1]?.url || thumbs[0]?.url);

function toTrack(item) {
	if (!item?.id || !item.title) return null;
	// Songs expose "artists"; videos (official MVs, uploads, covers) expose "authors" instead.
	const people = item.artists ?? item.authors ?? [];
	return {
		provider: "youtube",
		id: item.id,
		title: item.title,
		artists: people.map((person) => person.name).filter(Boolean),
		album: item.album?.name || "",
		durationMs: (item.duration?.seconds ?? 0) * 1000,
		thumbnail: thumbnailOf(item.thumbnail?.contents ?? []),
	};
}

// One result stream for a single search type. The first page comes from search(); every later page
// comes from getContinuation() (YouTube Music only offers continuations for filtered searches).
function createPagedSearch(yt, query, type, convert = toTrack) {
	let page = null;
	let done = false;
	return {
		get done() {
			return done;
		},
		async next() {
			if (done) return [];
			// Assign state only after the request succeeded, so a failed call can simply be retried.
			let nextPage;
			let nodes;
			if (!page) {
				nextPage = await yt.music.search(query, { type });
				nodes = nextPage.contents?.find((node) => node.type === "MusicShelf")?.contents ?? [];
			} else {
				nextPage = await page.getContinuation();
				nodes = nextPage.contents?.contents ?? [];
			}
			page = nextPage;
			done = !page.has_continuation;
			return Array.from(nodes).map(convert).filter(Boolean);
		}
	};
}

// Songs only (the old behaviour) hides covers, live versions, remixes and uploads that exist only as
// videos, which is why many tracks never showed up. Query both and merge the two result lists.
// The returned session hands out results in pages (take) so the UI can load more while scrolling.
export function createYoutubeSearch(query) {
	const words = normalizeText(query).split(" ").filter(Boolean);
	const seen = new Set();
	const buffer = [];
	let streams = null;

	// Stable partition: tracks whose title/artist/album contain every query word go first. Everything
	// else keeps YouTube's own order, so a mismatch (e.g. localized artist names) never reorders results.
	// This only reorders within one fetched batch, so rows that are already on screen never move.
	const matches = (track) => {
		const haystack = normalizeText([track.title, ...track.artists, track.album].join(" "));
		return words.every((word) => haystack.includes(word));
	};

	async function fillBuffer() {
		const active = streams.filter((stream) => !stream.done);
		const settled = await Promise.allSettled(active.map((stream) => stream.next()));
		if (settled.every((r) => r.status === "rejected")) throw settled[0].reason;
		const lists = settled.map((r) => (r.status === "fulfilled" ? r.value : []));

		// Interleave by rank so neither list drowns the other, then drop duplicates (same id, or the same
		// title and first artist, which is typically a song and its own music video). The seen set is shared
		// across pages, so duplicates are also dropped between pages.
		const merged = [];
		for (let i = 0; i < Math.max(0, ...lists.map((list) => list.length)); i++) {
			for (const track of lists.map((list) => list[i])) {
				if (!track) continue;
				// Without an artist the title alone says too little to call two results the same track.
				const artist = normalizeText(track.artists?.[0]);
				const key = artist ? `${normalizeText(track.title)}|${artist}` : null;
				if (seen.has(track.id) || (key && seen.has(key))) continue;
				seen.add(track.id);
				if (key) seen.add(key);
				merged.push(track);
			}
		}
		const hit = [];
		const rest = [];
		for (const track of merged) (words.length && matches(track) ? hit : rest).push(track);
		buffer.push(...hit, ...rest);
	}

	return {
		// True while there is anything left to hand out or to fetch.
		get hasMore() {
			return buffer.length > 0 || !streams || streams.some((stream) => !stream.done);
		},
		// Returns up to `count` tracks. Fetches further pages when the buffer runs dry.
		async take(count) {
			const yt = await getInnertube();
			streams ??= ["song", "video"].map((type) => createPagedSearch(yt, query, type));
			// A page can consist entirely of duplicates, so allow a few fetches before giving up.
			for (let attempt = 0; attempt < 5 && buffer.length < count && streams.some((stream) => !stream.done); attempt++) {
				try {
					await fillBuffer();
				} catch (error) {
					// Hand out what the earlier rounds found. With nothing left, the next take() rejects again.
					if (!buffer.length) throw error;
					debug("search", `youtube: returning a partial batch: ${error?.message || error}`);
					break;
				}
			}
			return buffer.splice(0, count);
		}
	};
}

export async function youtubeSearch(query, limit) {
	return createYoutubeSearch(query).take(limit);
}

// An artist (or user channel) result of YouTube Music as an artist of this extension, or null for anything else.
function toArtist(item) {
	// A search result (MusicResponsiveListItem) has `name` and thumbnail.contents, a carousel item
	// (MusicTwoRowItem, e.g. "Fans might also like") has `title` and a plain thumbnail array.
	const name = item?.name || item?.title?.toString?.();
	if (item?.item_type !== "artist" || !item.id || !name) return null;
	const thumbs = Array.isArray(item.thumbnail) ? item.thumbnail : item.thumbnail?.contents ?? [];
	return {
		provider: "youtube",
		id: item.id,
		name,
		detail: item.subscribers || "",
		thumbnail: thumbnailOf(thumbs),
	};
}

// A playlist result of YouTube Music as a playlist of this extension, or null for anything else.
function toPlaylist(item) {
	if (item?.item_type !== "playlist" || !item.id || !item.title) return null;
	return {
		provider: "youtube",
		id: String(item.id).replace(/^VL/, ""), // a search result carries the browse ID: "VL" + the playlist ID
		name: item.title,
		detail: [item.author?.name, item.item_count].filter(Boolean).join(" \u00b7 "),
		author: item.author?.name || "",
		count: item.item_count || "",
		thumbnail: thumbnailOf(item.thumbnail?.contents ?? []),
	};
}

// An album result of YouTube Music as an album of this extension, or null for anything else. An album is opened
// and played like a playlist (isAlbum tells them apart: see createYoutubeAlbumTracks).
function toAlbum(item) {
	if (item?.item_type !== "album" || !item.id || !item.title) return null;
	return {
		provider: "youtube",
		id: item.id, // the browse ID ("MPREb_...")
		name: item.title,
		isAlbum: true,
		author: item.author?.name || "",
		year: item.year || "",
		count: "",
		thumbnail: thumbnailOf(item.thumbnail?.contents ?? []),
	};
}

// A paged search of one result type that is not a track (artists, playlists, albums), shaped like createYoutubeSearch
// (take(n), hasMore). `convert` maps a result to an item (or null); items with an ID seen before are dropped.
function createPagedItemSearch(query, type, convert) {
	const seen = new Set();
	const buffer = [];
	let stream = null;
	return {
		get hasMore() {
			return buffer.length > 0 || !stream || !stream.done;
		},
		async take(count) {
			const yt = await getInnertube();
			stream ??= createPagedSearch(yt, query, type, convert);
			// A page can be empty or consist of duplicates only, so allow a few fetches before giving up.
			for (let attempt = 0; attempt < 5 && buffer.length < count && !stream.done; attempt++) {
				for (const item of await stream.next()) {
					if (seen.has(item.id)) continue;
					seen.add(item.id);
					buffer.push(item);
				}
			}
			return buffer.splice(0, count);
		}
	};
}

export const createYoutubeArtistSearch = (query) => createPagedItemSearch(query, "artist", toArtist);
export const createYoutubePlaylistSearch = (query) => createPagedItemSearch(query, "playlist", toPlaylist);
export const createYoutubeAlbumSearch = (query) => createPagedItemSearch(query, "album", toAlbum);

// The tracks of one playlist in the playlist's own order, paged by its continuations (take(n), hasMore).
// Entries that cannot be played (deleted or private videos have no ID) are dropped. Nothing but the page that
// is needed is fetched, so a playlist of thousands of tracks costs one request until the end is approached.
export function createYoutubePlaylistTracks(playlist) {
	const buffer = [];
	let page = null;
	let done = false;
	return {
		get hasMore() {
			return buffer.length > 0 || !done;
		},
		async take(count) {
			const yt = await getInnertube();
			while (buffer.length < count && !done) {
				// Assign state only after the request succeeded, so a failed call can simply be retried.
				const next = page ? await page.getContinuation() : await yt.music.getPlaylist(playlist.id);
				page = next;
				done = !next.has_continuation;
				buffer.push(...Array.from(next.items ?? []).map(toTrack).filter(Boolean));
			}
			return buffer.splice(0, count);
		}
	};
}

// The tracks of one album in the album's own order (take(n), hasMore), shaped like createYoutubePlaylistTracks.
// An album page lists all of its tracks at once, without continuations. Its rows carry neither a cover nor, usually,
// artists, so they are the album's: the cover and the artist of the album, and its name as the album of every track.
export function createYoutubeAlbumTracks(album) {
	let buffer = null;
	return {
		get hasMore() {
			return !buffer || buffer.length > 0;
		},
		async take(count) {
			if (!buffer) {
				const yt = await getInnertube();
				const page = await yt.music.getAlbum(album.id);
				// Assign only after the request succeeded, so a failed call can simply be retried.
				buffer = Array.from(page.contents ?? [])
					.map(toTrack)
					.filter(Boolean)
					.map((track) => ({
						...track,
						artists: track.artists.length ? track.artists : [album.author].filter(Boolean),
						album: album.name,
						thumbnail: track.thumbnail || album.thumbnail,
					}));
			}
			return buffer.splice(0, count);
		}
	};
}

// The artists YouTube Music shows on an artist's page as similar ("Fans might also like"). The shelf is found
// by what it holds (a carousel made of artists only), not by its title, which is translated.
export async function youtubeRelatedArtists(artist) {
	const yt = await getInnertube();
	const page = await yt.music.getArtist(artist.id);
	for (const section of Array.from(page.sections ?? [])) {
		if (section.type !== "MusicCarouselShelf") continue;
		const nodes = Array.from(section.contents ?? []);
		const artists = nodes.map(toArtist).filter(Boolean);
		if (artists.length && artists.length === nodes.length) return artists.filter((related) => related.id !== artist.id);
	}
	return [];
}

// The songs on an artist's page, most popular first. The library's own getAllSongs() gives the full "Top songs"
// list, but it finds that shelf by its (English) title, so when it fails the first shelf of the page that holds
// songs or videos is used instead (the few songs the page itself shows).
export async function youtubeArtistTracks(artist) {
	const yt = await getInnertube();
	const page = await yt.music.getArtist(artist.id);
	const isTrack = (node) => node?.item_type === "song" || node?.item_type === "video";
	let nodes = [];
	try {
		nodes = Array.from((await page.getAllSongs())?.contents ?? []);
	} catch (error) {
		debug("artist", `no full song list for ${artist.id}: ${error?.message || error}`);
	}
	if (!nodes.some(isTrack)) {
		const shelf = Array.from(page.sections ?? []).find((section) => section.type === "MusicShelf" && Array.from(section.contents ?? []).some(isTrack));
		nodes = Array.from(shelf?.contents ?? []);
	}
	const seen = new Set();
	const tracks = [];
	for (const node of nodes) {
		const track = isTrack(node) ? toTrack(node) : null;
		if (!track) continue;
		// An artist's own page may leave the artist out of its rows: it is the artist whose page this is.
		if (!track.artists.length) track.artists = [artist.name];
		// A song and its music video are the same song to a listener.
		const key = `${normalizeText(track.title)}|${normalizeText(track.artists[0])}`;
		if (seen.has(track.id) || seen.has(key)) continue;
		seen.add(track.id);
		seen.add(key);
		tracks.push(track);
	}
	// A track without a length would get a made-up placeholder length: prefer those that have one.
	const measured = tracks.filter((track) => track.durationMs > 0);
	return measured.length ? measured : tracks;
}

// The tracks YouTube Music plays after this one (its "Up next" list, or the automix when there is none).
// The list starts with the track itself. An entry is a PlaylistPanelVideo, or a wrapper around one in `primary`.
export async function youtubeRecommend(track) {
	const yt = await getInnertube();
	const panel = await yt.music.getUpNext(track.id);
	const tracks = [];
	for (const node of Array.from(panel?.contents ?? [])) {
		const video = node?.primary ?? node;
		const title = video?.title?.toString?.() ?? "";
		if (!video?.video_id || !title) continue;
		const people = video.artists?.length ? video.artists.map((person) => person.name) : [video.author];
		tracks.push({
			provider: "youtube",
			id: video.video_id,
			title,
			artists: people.filter(Boolean),
			album: video.album?.name || "",
			durationMs: (video.duration?.seconds ?? 0) * 1000,
			thumbnail: thumbnailOf(Array.from(video.thumbnail ?? [])),
		});
	}
	return tracks;
}

export const youtubeOpenUrl = (track) => `https://music.youtube.com/watch?v=${encodeURIComponent(track.id)}`;
export const youtubeOpenArtistUrl = (artist) => `https://music.youtube.com/channel/${encodeURIComponent(artist.id)}`;
export const youtubeOpenPlaylistUrl = (playlist) => `https://music.youtube.com/playlist?list=${encodeURIComponent(playlist.id)}`;
export const youtubeOpenAlbumUrl = (album) => `https://music.youtube.com/browse/${encodeURIComponent(album.id)}`;
export const youtubeThumbnail = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

// Title, artist and cover of a video that no stored data knows about: ask YouTube's oEmbed endpoint, which
// needs no API key and returns the title and the channel name of any public video.
export async function youtubeFetchDisplay(id) {
	const watch = `https://www.youtube.com/watch?v=${id}`;
	const res = await curlFetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`, {
		method: "GET",
		headers: { accept: "application/json" },
	});
	if (!res.ok) throw new Error(`oEmbed returned HTTP ${res.status}`);
	const data = await res.json();
	if (!data?.title) return null;
	// Auto-generated artist channels are called "<artist> - Topic".
	const artist = String(data.author_name || "").replace(/\s+-\s+Topic$/i, "");
	return { title: data.title, artist, album: "", thumbnail: data.thumbnail_url || youtubeThumbnail(id), letterbox: true };
}