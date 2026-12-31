// Lyrics from LRCLIB (https://lrclib.net), a free lyrics database with synced (LRC) lyrics.
// API reference: https://lrclib.net/docs
//
// Nothing is written to disk: found lyrics (and misses) are only kept in memory for a while.

import { trackKey } from "../playback/audio-cache.js";
import { trackDurationSec } from "../playback/stream.js";
import { curlFetch } from "../net/curl.js";
import { withTimeout } from "../util.js";
import { parseLrc } from "./lrc.js";

const API_ROOT = "https://lrclib.net/api";
// How far (seconds) the length of a result may be from the length of the track. Lyrics of another version
// (live, remix, a different edit) would drift, so a result further off than this is not used.
const MAX_DURATION_GAP = 5;
// Word timing shows a drift far more than line timing does, so it is only used when the lengths are closer.
const MAX_WORD_SYNC_GAP = 2;
const CACHE_LIMIT = 30;

const cache = new Map(); // track key -> result
const inflight = new Map(); // track key -> promise

// LRCLIB allows cross-origin requests, so a plain fetch is tried first. When Spotify's page refuses it
// (CSP / CORS), the request goes through libcurl.js instead, and later requests keep using that way.
let direct = true;

async function getJson(path) {
	const url = `${API_ROOT}${path}`;
	let res = null;
	if (direct) {
		try {
			res = await withTimeout(fetch(url), 10000, "LRCLIB");
		} catch {
			// Fall through to libcurl.js. If that fails too, its error is the one that is reported.
		}
	}
	if (!res) {
		res = await withTimeout(curlFetch(url), 20000, "LRCLIB");
		direct = false;
	}
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	// The body of a plain fetch has no limit of its own (the libcurl.js path has one, see src/net/guard.js).
	return withTimeout(res.json(), 10000, "LRCLIB");
}

// YouTube Music names auto-generated artist channels "<Artist> - Topic"; VEVO channels end in "VEVO".
const cleanArtist = (name) => String(name ?? "").replace(/\s*-\s*Topic$/i, "").replace(/VEVO$/i, "").trim();

// Drops bracketed parts such as "(Official Video)", "[MV]" or "【公式】", which a lyrics database does not have.
function cleanTitle(title) {
	const plain = String(title ?? "")
		.replace(/[(（[【［][^)）\]】］]*[)）\]】］]/g, " ")
		.replace(/\s+/g, " ")
		.trim();
	return plain || String(title ?? "").trim();
}

// A Japanese song is sung in kana and kanji, but a search can also return a romanized version of it, which LRCLIB
// lists first just as often. Which script a result is in is read from its lyrics: the plain lyrics and the timed
// lines of the synced ones. Metadata tags are taken out first (uploads often carry the Japanese song title in
// [ti:...], even when the lyrics themselves are romanized), so a title in the tags does not make a result look
// Japanese; a tag is a bracketed part that holds a colon, which lyric text itself rarely does.
const JAPANESE_CHAR = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
const METADATA_TAG = /\[[^\]]*:[^\]]*\]/g;

function lyricsText(result) {
	const timed = parseLrc(result.syncedLyrics ?? "")
		.map((line) => line.text)
		.join("\n");
	return `${result.plainLyrics ?? ""}\n${timed}`.replaceAll(METADATA_TAG, " ");
}

const isJapanese = (result) => JAPANESE_CHAR.test(lyricsText(result));

// Whether the word timing of a result can be used for a track of `seconds` length.
const hasUsableWords = (result, seconds) =>
	Boolean(result.hasWordSync && result.lyricsfile) && seconds > 0 && result.duration > 0 && Math.abs(result.duration - seconds) <= MAX_WORD_SYNC_GAP;

// The best usable result for a track of `seconds` length, or null. Japanese lyrics come first (a romanized
// version of the same song is the fallback, not the match), then lyrics with timing, then word timing,
// then the closest length.
// Without a known length every result is a candidate, so the first synced one wins.
export function pickBest(results, seconds) {
	const usable = (Array.isArray(results) ? results : []).filter((r) => r && (r.syncedLyrics || r.plainLyrics || r.instrumental));
	const scored = usable.map((r) => ({ r, gap: seconds > 0 && r.duration > 0 ? Math.abs(r.duration - seconds) : null }));
	const close = seconds > 0 ? scored.filter((s) => s.gap !== null && s.gap <= MAX_DURATION_GAP) : scored;
	close.sort(
		(a, b) =>
			Number(isJapanese(b.r)) - Number(isJapanese(a.r)) ||
			Number(Boolean(b.r.syncedLyrics)) - Number(Boolean(a.r.syncedLyrics)) ||
			Number(hasUsableWords(b.r, seconds)) - Number(hasUsableWords(a.r, seconds)) ||
			(a.gap ?? 0) - (b.gap ?? 0),
	);
	return close[0]?.r ?? null;
}

// { kind: "synced", lines, lyricsfile? } | { kind: "plain", text } | { kind: "instrumental" } | { kind: "none" }
// A result with lyrics (or marked instrumental) also has sourceId, the ID of the LRCLIB record it came from.
function toResult(found, seconds) {
	if (!found) return { kind: "none" };
	const source = Number.isInteger(found.id) && found.id > 0 ? { sourceId: found.id } : {};
	if (found.syncedLyrics) {
		const lines = parseLrc(found.syncedLyrics);
		// The Lyricsfile is only parsed by the view that draws words (lyrics/view.js).
		if (lines.length) return { kind: "synced", lines, ...source, ...(hasUsableWords(found, seconds) && { lyricsfile: found.lyricsfile }) };
	}
	if (found.plainLyrics?.trim()) return { kind: "plain", text: found.plainLyrics.trim(), ...source };
	if (found.instrumental) return { kind: "instrumental", ...source };
	return { kind: "none" };
}

async function fetchLyrics(track) {
	const seconds = track.durationMs > 0 ? track.durationMs / 1000 : trackDurationSec();
	const artist = cleanArtist(track.artists?.[0]);
	const title = cleanTitle(track.title);
	// From the most exact search to the loosest. The artist of a niconico video is its uploader, and other
	// services may name the artist differently, so the last search goes by the title alone; the length check
	// in pickBest keeps a wrong match out.
	const searches = [
		...(artist ? [{ track_name: track.title, artist_name: artist }] : []),
		...(artist && title !== track.title ? [{ track_name: title, artist_name: artist }] : []),
		{ q: artist ? `${title} ${artist}` : title },
		{ q: title },
	];
	const tried = new Set();
	for (const params of searches) {
		const query = new URLSearchParams(params).toString();
		if (tried.has(query)) continue;
		tried.add(query);
		const found = pickBest(await getJson(`/search?${query}`), seconds);
		if (found) return toResult(found, seconds);
	}
	return { kind: "none" };
}

// Resolves with the lyrics result of a track. Rejects when LRCLIB cannot be reached (that is not remembered, so
// the next call tries again); a track without lyrics is a result ({ kind: "none" }) and is remembered.
export function loadLyrics(track) {
	const key = trackKey(track);
	const known = cache.get(key);
	if (known) return Promise.resolve(known);
	if (inflight.has(key)) return inflight.get(key);
	const promise = fetchLyrics(track)
		.then((result) => {
			cache.set(key, result);
			while (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
			return result;
		})
		.finally(() => inflight.delete(key));
	inflight.set(key, promise);
	return promise;
}
