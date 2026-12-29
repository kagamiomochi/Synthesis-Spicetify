// Internet Archive: the public search and metadata endpoints, and turning items and files into objects of this extension.

import { curlFetch } from "../../net/curl.js";

export const ARCHIVE_ORIGIN = "https://archive.org";
// Audio on archive.org also holds podcasts, audiobooks and doubtful uploads, so only music collections are searched.
export const ARCHIVE_COLLECTIONS = ["etree", "netlabels", "georgeblood"];
const METADATA_CACHE_LIMIT = 50;
const metadataCache = new Map(); // identifier -> promise of the item's metadata

async function archiveJson(url, signal) {
	const res = await curlFetch(url, { method: "GET", headers: { accept: "application/json" }, signal });
	if (!res.ok) throw new Error(`Internet Archive returned HTTP ${res.status}`);
	return res.json();
}

const first = (value) => String((Array.isArray(value) ? value[0] : value) ?? "");

// The words of a query without anything that the Lucene syntax of the search would read as an operator.
export const archiveWords = (query) =>
	String(query ?? "")
		.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, " ")
		.split(/\s+/)
		.filter((word) => word && !/^(AND|OR|NOT)$/.test(word));

// One page of items that match `clause` inside the music collections.
export async function archiveSearchItems(clause, { page = 1, rows = 20, sort } = {}) {
	const q = `${clause} AND mediatype:(audio OR etree) AND collection:(${ARCHIVE_COLLECTIONS.join(" OR ")}) AND -collection:stream_only AND -access-restricted-item:true`;
	const params = new URLSearchParams({ q, rows: String(rows), page: String(page), output: "json" });
	for (const field of ["identifier", "title", "creator", "year"]) params.append("fl[]", field);
	if (sort) params.append("sort[]", sort);
	const data = await archiveJson(`${ARCHIVE_ORIGIN}/advancedsearch.php?${params}`);
	const docs = data?.response?.docs ?? [];
	return { docs, hasNext: page * rows < (data?.response?.numFound ?? 0) };
}

export function archiveMetadata(identifier, signal) {
	// A request with a signal is not shared: aborting it would fail the other callers too.
	const cached = metadataCache.get(identifier);
	if (cached) return cached;
	const request = archiveJson(`${ARCHIVE_ORIGIN}/metadata/${encodeURIComponent(identifier)}`, signal);
	if (signal) return request;
	metadataCache.set(identifier, request);
	request.catch(() => metadataCache.delete(identifier));
	if (metadataCache.size > METADATA_CACHE_LIMIT) metadataCache.delete(metadataCache.keys().next().value);
	return request;
}

export const archiveResetCache = () => metadataCache.clear();

// A short stable hash (FNV-1a) of a file name. Names are too long and too free for a placeholder's tag.
export function archiveFileHash(name) {
	let hash = 0x811c9dc5;
	for (const byte of new TextEncoder().encode(name)) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
	return hash.toString(16).padStart(8, "0");
}

export function parseArchiveId(id) {
	const [identifier, hash] = String(id).split("~");
	return { identifier, hash };
}

// "215.3" or "3:35" as milliseconds.
const lengthMs = (value) => Math.round(String(value ?? "").split(":").reduce((sum, part) => sum * 60 + Number(part), 0) * 1000) || 0;

export const archiveThumbnail = (identifier) => `${ARCHIVE_ORIGIN}/services/img/${encodeURIComponent(identifier)}`;

// The playable tracks of an item: one MP3 per recording, in the order of the item.
export function archiveTracks(identifier, data) {
	const metadata = data?.metadata ?? {};
	if ([metadata.collection].flat().includes("stream_only") || String(metadata["access-restricted-item"]) === "true") return [];
	const files = data?.files ?? [];
	const byName = new Map(files.map((file) => [file.name, file]));
	const chosen = new Map(); // original file name -> MP3 file
	for (const file of files) {
		if (!/\.mp3$/i.test(file.name ?? "") || String(file.private) === "true") continue;
		const key = file.original || file.name;
		// An item can hold several bitrates of one recording; the VBR one is preferred.
		if (!chosen.has(key) || file.format === "VBR MP3") chosen.set(key, file);
	}
	return [...chosen.entries()]
		.map(([key, file]) => {
			// A derived MP3 often lacks the tags that the original file has.
			const source = byName.get(key) ?? {};
			const title = first(file.title || source.title) || file.name.replace(/^.*\//, "").replace(/\.mp3$/i, "");
			return {
				order: parseInt(file.track || source.track, 10) || 0,
				name: file.name,
				track: {
					provider: "archive",
					id: `${identifier}~${archiveFileHash(file.name)}`,
					title,
					artists: [first(file.creator || source.creator || metadata.creator)].filter(Boolean),
					album: first(metadata.title),
					durationMs: lengthMs(file.length || source.length),
					thumbnail: archiveThumbnail(identifier),
					url: `${ARCHIVE_ORIGIN}/details/${identifier}/${file.name.split("/").map(encodeURIComponent).join("/")}`,
				},
			};
		})
		.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, undefined, { numeric: true }))
		.map(({ name, track }) => ({ name, track }));
}

export function archiveToAlbum(doc) {
	if (!doc?.identifier) return null;
	return {
		provider: "archive",
		id: doc.identifier,
		name: first(doc.title) || doc.identifier,
		isAlbum: true,
		author: first(doc.creator),
		year: first(doc.year),
		count: "",
		thumbnail: archiveThumbnail(doc.identifier),
		url: `${ARCHIVE_ORIGIN}/details/${doc.identifier}`,
	};
}
