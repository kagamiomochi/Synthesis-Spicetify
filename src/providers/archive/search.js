// Internet Archive: search sessions, albums (= items), creators, recommendations and display lookup.
// The search only knows items, so songs are found by opening the matching items one after another.

import { ARCHIVE_ORIGIN, archiveMetadata, archiveSearchItems, archiveThumbnail, archiveToAlbum, archiveTracks, archiveWords, parseArchiveId } from "./api.js";
import { logWarn } from "../../log.js";

const ITEMS_PER_TAKE = 6; // metadata requests that one batch of songs may cost
const UNMATCHED_PER_ITEM = 3; // songs shown of an item whose song titles do not contain the query

// A paged session over `read(page)` -> { docs, hasNext }.
function pagedItems(read, convert) {
	const seen = new Set();
	const buffer = [];
	let page = 1;
	let done = false;
	return {
		get hasMore() {
			return buffer.length > 0 || !done;
		},
		async take(count) {
			for (let attempt = 0; attempt < 3 && buffer.length < count && !done; attempt++) {
				const { docs, hasNext } = await read(page);
				page++;
				if (!hasNext || !docs.length) done = true;
				for (const doc of docs) {
					const item = convert(doc);
					if (!item || seen.has(item.id)) continue;
					seen.add(item.id);
					buffer.push(item);
				}
			}
			return buffer.splice(0, count);
		},
	};
}

async function itemTracks(identifier) {
	return archiveTracks(identifier, await archiveMetadata(identifier)).map((entry) => entry.track);
}

export function createArchiveSearch(query) {
	const words = archiveWords(query);
	const needles = words.map((word) => word.toLowerCase());
	const items = pagedItems((page) => archiveSearchItems(`(${words.join(" ")})`, { page }), archiveToAlbum);
	const buffer = [];
	return {
		get hasMore() {
			return words.length > 0 && (buffer.length > 0 || items.hasMore);
		},
		async take(count) {
			if (!words.length) return [];
			let opened = 0;
			while (buffer.length < count && opened < ITEMS_PER_TAKE && items.hasMore) {
				const albums = await items.take(Math.min(3, ITEMS_PER_TAKE - opened));
				if (!albums.length) break;
				opened += albums.length;
				const lists = await Promise.allSettled(albums.map((album) => itemTracks(album.id)));
				for (const list of lists) {
					if (list.status === "rejected") {
						logWarn("Internet Archive item failed", list.reason);
						continue;
					}
					const matched = list.value.filter((track) => needles.every((needle) => track.title.toLowerCase().includes(needle)));
					buffer.push(...(matched.length ? matched : list.value.slice(0, UNMATCHED_PER_ITEM)));
				}
			}
			return buffer.splice(0, count);
		},
	};
}
export const archiveSearch = (query, limit) => createArchiveSearch(query).take(limit);

export function createArchiveAlbumSearch(query) {
	const words = archiveWords(query);
	if (!words.length) return { hasMore: false, take: async () => [] };
	return pagedItems((page) => archiveSearchItems(`(${words.join(" ")})`, { page }), archiveToAlbum);
}

// Creators have no search of their own: they are the creators of the items whose creator matches.
export function createArchiveArtistSearch(query) {
	const words = archiveWords(query);
	if (!words.length) return { hasMore: false, take: async () => [] };
	return pagedItems(
		(page) => archiveSearchItems(`creator:(${words.join(" ")})`, { page, rows: 50 }),
		(doc) => {
			const name = String([doc.creator].flat()[0] ?? "");
			if (!name) return null;
			return {
				provider: "archive",
				id: name,
				name,
				detail: "",
				thumbnail: archiveThumbnail(doc.identifier),
				url: `${ARCHIVE_ORIGIN}/search?query=${encodeURIComponent(`creator:"${name}"`)}`,
			};
		}
	);
}

export function createArchiveAlbumTracks(album) {
	let tracks = null;
	let index = 0;
	return {
		get hasMore() {
			return !tracks || index < tracks.length;
		},
		async take(count) {
			tracks ??= await itemTracks(album.id);
			const slice = tracks.slice(index, index + count);
			index += slice.length;
			return slice;
		},
	};
}

// The first songs of the creator's most downloaded items.
export async function archiveArtistTracks(artist) {
	const name = String(artist.id).replace(/["\\]/g, " ");
	const { docs } = await archiveSearchItems(`creator:"${name}"`, { rows: 3, sort: "downloads desc" });
	const lists = await Promise.all(docs.map((doc) => itemTracks(doc.identifier)));
	return lists.flat().slice(0, 30);
}

// There is no list of related songs: what plays next is the rest of the same item.
export async function archiveRecommend(track) {
	const { identifier } = parseArchiveId(track.id);
	const tracks = await itemTracks(identifier);
	return tracks.slice(tracks.findIndex((other) => other.id === track.id) + 1);
}

export const archiveOpenUrl = (track) => track.url || `${ARCHIVE_ORIGIN}/details/${parseArchiveId(track.id).identifier}`;
export const archiveOpenArtistUrl = (artist) => artist.url || null;
export const archiveOpenAlbumUrl = (album) => album.url || null;

export async function archiveFetchDisplay(id) {
	const track = (await itemTracks(parseArchiveId(id).identifier)).find((other) => other.id === id);
	if (!track) return null;
	return { title: track.title, artist: track.artists.join(", "), album: track.album, thumbnail: track.thumbnail, letterbox: false };
}
