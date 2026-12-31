// Hands the lyrics of Synthesis tracks to Spicy Lyrics (https://github.com/Spikerko/spicy-lyrics), so that its
// lyrics view can draw them.
//
// Spicy Lyrics looks a song up by its Spotify track ID, which a Synthesis track does not have: Spotify only sees
// the placeholder file (spotify:local:...). Before it asks its server, though, Spicy Lyrics checks its own local
// lyrics database (what its Lyrics Manager fills with uploaded TTML files), keyed by the URI of the song. So the
// lyrics from LRCLIB are converted to TTML and stored there under the URI of the placeholder.
//
// The database is opened directly (IndexedDB "spicylyrics", object store "lyricsStore", TTML text under the URI),
// because `window.SpicyLyrics` is only exposed while Spicy Lyrics is in its developer mode. That layout is not a
// documented interface: when the database is not there (Spicy Lyrics not installed, or changed) nothing happens.
//
// Spicy Lyrics reads the database once when the song changes, so the lyrics have to be stored before that
// (see provideSpicyLyricsBefore). Entries written here carry a marker, are kept to a few, and are removed again
// when the setting is turned off or at the next start, so that the Lyrics Manager does not fill up.

import { config } from "../config.js";
import { placeholderTracks, savedTracks } from "../playback/saved.js";
import { state } from "../playback/state.js";
import { debug } from "../log.js";
import { loadLyrics } from "./lrclib.js";
import { loadWordLines } from "./lyricsfile.js";

const TTML_MARKER = "synthesis-spicetify"; // written into every TTML made here, to tell it from the user's own uploads
const SPICY_KEEP_LIMIT = 12; // entries kept in Spicy Lyrics' database at the same time
const SPICY_RETRY_MS = 60000; // after LRCLIB could not be reached
const SPICY_WAIT_MS = 1500; // the most that starting a song waits for its lyrics
const SPICY_ABSENT_MS = 30000; // how long to leave Spicy Lyrics' database alone after it was not there
const SPICY_DB = "spicylyrics";
const SPICY_STORE = "lyricsStore";
const MAX_SYLLABLE_CHARS = 8; // a longer syllable is cut up, see splitLong

const writtenUris = new Set(); // URIs this session wrote, oldest first
const storedUris = new Set(); // URIs whose lyrics are in Spicy Lyrics' database now: ours, or uploaded by the user
const presentUris = new Set(); // of those, the ones that were there before their song started, so that Spicy Lyrics shows them
const listeners = new Set();
const doneUris = new Set(); // URIs that are done: written, or without usable lyrics, or the user's own upload is there
const failedAtMs = new Map(); // URI -> when the lookup failed
const lookups = new Map(); // URI -> promise
let cleanedUp = false;
let absentAt = 0; // when Spicy Lyrics' database was last found missing

// The Spicy Lyrics switch sits under "Show lyrics", so it has no effect while lyrics are off.
const spicyEnabled = () => config.lyricsEnabled && config.spicyLyrics;

// ---- TTML ----

const escapeTtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

// 83.5 -> "1:23.500"
function ttmlClock(seconds) {
	const ms = Math.max(0, Math.round(seconds * 1000));
	const minutes = Math.floor(ms / 60000);
	const rest = ((ms % 60000) / 1000).toFixed(3).padStart(6, "0");
	return `${minutes}:${rest}`;
}

function buildTtml(timing, body) {
	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		`<!-- ${TTML_MARKER} -->`,
		`<tt xmlns="http://www.w3.org/ns/ttml" xmlns:itunes="http://music.apple.com/lyric-ttml-internal" itunes:timing="${timing}"><body><div>`,
		...body,
		"</div></body></tt>",
	].join("\n");
}

const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
const lengthOf = (text) => [...text.trim()].length;

// Spicy Lyrics cannot wrap inside a syllable that it draws letter by letter, so a long one (a phrase, or a whole
// line) would run off the screen. It is cut at word boundaries; the times of the pieces are estimated from their
// share of the characters.
export function splitLong(word) {
	if (lengthOf(word.text) <= MAX_SYLLABLE_CHARS) return [word];
	const pieces = [];
	for (const { segment, isWordLike } of segmenter.segment(word.text)) {
		const last = pieces.length - 1;
		// Spaces and punctuation stay with the text before them.
		if (last >= 0 && (!isWordLike || lengthOf(pieces[last] + segment) <= MAX_SYLLABLE_CHARS)) pieces[last] += segment;
		else pieces.push(segment);
	}
	const total = [...word.text].length;
	const timeAt = (chars) => word.time + ((word.end - word.time) * chars) / total;
	let done = 0;
	return pieces.map((text) => {
		const time = timeAt(done);
		done += [...text].length;
		return { time, end: timeAt(done), text };
	});
}

// Word timing in the form of Apple Music's TTML, which Spicy Lyrics shows syllable by syllable. Spicy Lyrics joins
// two spans into one word when nothing is between them, so a space is written only where the lyrics have one.
function wordTtml(lines, durationSec) {
	const span = (begin, end, text) => `<span begin="${ttmlClock(begin)}" end="${ttmlClock(Math.max(begin, end))}">${escapeTtml(text)}</span>`;
	const body = [];
	lines.forEach((line, i) => {
		if (!line.text) return;
		const lineEnd = lines[i + 1]?.time ?? (durationSec > line.time ? durationSec : line.time + 5);
		// A line without words of its own counts as one syllable.
		const words = (line.words ?? [{ time: line.time, end: lineEnd, text: line.text }]).filter((word) => word.text.trim()).flatMap(splitLong);
		const spans = words.map((word) => span(word.time, word.end, word.text.trim()) + (/\s$/.test(word.text) ? " " : "")).join("").trimEnd();
		const end = Math.max(...words.map((word) => word.end));
		body.push(`<p begin="${ttmlClock(line.time)}" end="${ttmlClock(Math.max(line.time, end))}">${spans}</p>`);
	});
	return body.length ? buildTtml("Word", body) : null;
}

// A line ends where the next one starts (a gap between lines is a line without text, which is not written).
// The last line ends with the song, or a few seconds after it starts when the length is not known.
export function toTtml(result, durationSec, wordLines = null) {
	if (wordLines) return wordTtml(wordLines, durationSec);
	if (result?.kind === "synced") {
		const lines = result.lines;
		const body = [];
		lines.forEach((line, i) => {
			if (!line.text) return;
			const next = lines[i + 1]?.time;
			const end = next ?? (durationSec > line.time ? durationSec : line.time + 5);
			body.push(`<p begin="${ttmlClock(line.time)}" end="${ttmlClock(Math.max(line.time, end))}">${escapeTtml(line.text)}</p>`);
		});
		return body.length ? buildTtml("Line", body) : null;
	}
	if (result?.kind === "plain") {
		const body = result.text
			.split(/\r?\n/)
			.map((text) => text.trim())
			.filter(Boolean)
			.map((text) => `<p>${escapeTtml(text)}</p>`);
		return body.length ? buildTtml("None", body) : null;
	}
	return null; // instrumental or nothing found: Spicy Lyrics shows its own notice
}

// ---- Spicy Lyrics' database ----

// Resolves with the database (one connection, to be closed after use), or null when Spicy Lyrics has not created it.
// A connection is kept only for as long as it is used, so that Spicy Lyrics can still upgrade the database.
function openSpicyDb() {
	return new Promise((resolve, reject) => {
		let missing = false;
		const request = indexedDB.open(SPICY_DB);
		request.onupgradeneeded = () => {
			// It does not exist yet: do not create an empty one in the place of Spicy Lyrics' own.
			missing = true;
			request.transaction.abort();
		};
		request.onerror = () => (missing ? resolve(null) : reject(request.error));
		request.onsuccess = () => {
			const db = request.result;
			if (!db.objectStoreNames.contains(SPICY_STORE)) {
				db.close();
				resolve(null);
				return;
			}
			const settle = (request) => new Promise((done, fail) => ((request.onsuccess = () => done(request.result)), (request.onerror = () => fail(request.error))));
			const write = (run) =>
				new Promise((done, fail) => {
					const tx = db.transaction(SPICY_STORE, "readwrite");
					run(tx.objectStore(SPICY_STORE));
					tx.oncomplete = () => done();
					tx.onabort = tx.onerror = () => fail(tx.error);
				});
			resolve({
				put: (uri, ttml) => write((store) => store.put(ttml, uri)),
				remove: (uri) => write((store) => store.delete(uri)),
				getRaw: async (uri) => {
					const value = await settle(db.transaction(SPICY_STORE, "readonly").objectStore(SPICY_STORE).get(uri));
					return typeof value === "string" ? value : null;
				},
				listKeys: async () => (await settle(db.transaction(SPICY_STORE, "readonly").objectStore(SPICY_STORE).getAllKeys())).filter((key) => typeof key === "string"),
				close: () => db.close(),
			});
		};
	});
}

// Runs `run` with the database. Resolves with false (and does not run it) when Spicy Lyrics' database is not there.
async function usingSpicyDb(run) {
	if (Date.now() - absentAt < SPICY_ABSENT_MS) return false;
	const db = await openSpicyDb();
	if (!db) {
		absentAt = Date.now();
		return false;
	}
	try {
		await run(db);
		return true;
	} finally {
		db.close();
	}
}

const isOurTtml = (raw) => typeof raw === "string" && raw.includes(`<!-- ${TTML_MARKER} -->`);

const notifyChange = () => {
	for (const listener of listeners) {
		try {
			listener();
		} catch (error) {
			console.warn("[Synthesis Spicetify] a Spicy Lyrics listener failed", error);
		}
	}
};

// Whether Spicy Lyrics shows the lyrics of the song behind this placeholder URI (the lyrics view of Synthesis then
// does not need to). Only true when they were in its database before the song started: it reads them at that moment.
export const spicyHasLyrics = (uri) => Boolean(spicyEnabled() && uri && presentUris.has(uri));

// Calls `listener` whenever the answer of spicyHasLyrics may have changed.
export function onSpicyLyricsChange(listener) {
	listeners.add(listener);
}

// Called when a lookup that was started ahead of a song is done.
function markReady(uri) {
	if (!storedUris.has(uri) || presentUris.has(uri) || state.placeholderUri === uri) return; // already active: Spicy Lyrics has read its database
	presentUris.add(uri);
	notifyChange();
}

function forget(uri) {
	writtenUris.delete(uri);
	storedUris.delete(uri);
	if (presentUris.delete(uri)) notifyChange();
}

// Removes every entry made by this extension (keepUris stay). Entries of earlier sessions are found by their marker.
async function removeOurEntries(db, keepUris = new Set()) {
	const keys = (await db.listKeys()).filter((key) => key.startsWith("spotify:local:") && !keepUris.has(key));
	for (const key of keys) {
		if (isOurTtml(await db.getRaw(key))) await db.remove(key);
	}
	for (const uri of [...writtenUris]) if (!keepUris.has(uri)) forget(uri);
}

async function trimEntries(db) {
	const keep = new Set([state.placeholderUri]);
	for (const uri of [...writtenUris]) {
		if (writtenUris.size <= SPICY_KEEP_LIMIT) return;
		if (keep.has(uri)) continue;
		forget(uri);
		doneUris.delete(uri);
		await db.remove(uri);
	}
}

// ---- Providing ----

// savedTracks is a plain object (URI -> track), unlike placeholderTracks, which is a Map.
export const trackOfUri = (uri) => placeholderTracks.get(uri) ?? savedTracks[uri] ?? (state.placeholderUri === uri ? state.current : null);

async function provideNow(uri) {
	const track = trackOfUri(uri);
	if (!track) return;
	// Whatever is there without our marker was put there by the user, and stays.
	let occupied = false;
	const present = await usingSpicyDb(async (db) => {
		if (!cleanedUp) {
			cleanedUp = true;
			await removeOurEntries(db, new Set([uri]));
		}
		const existing = await db.getRaw(uri);
		if (!existing) return;
		occupied = true;
		doneUris.add(uri);
		storedUris.add(uri);
		if (isOurTtml(existing)) writtenUris.add(uri);
		debug("spicy", isOurTtml(existing) ? "lyrics are already in Spicy Lyrics" : "kept the lyrics that were uploaded to Spicy Lyrics", uri);
	});
	if (!present) {
		debug("spicy", "Spicy Lyrics' lyrics database was not found, so nothing was handed over");
		return;
	}
	if (occupied) return;
	const result = await loadLyrics(track);
	// Without the word timing (no YAML library, a broken file) the lines are still handed over.
	const wordLines = await loadWordLines(result).catch((error) => {
		debug("spicy", "could not read the word-synced lyrics", error);
		return null;
	});
	const ttml = toTtml(result, track.durationMs / 1000, wordLines);
	// The setting may have been turned off while LRCLIB was answering.
	if (!spicyEnabled()) return;
	doneUris.add(uri);
	if (!ttml) {
		debug("spicy", "no lyrics to hand over for", uri);
		return;
	}
	await usingSpicyDb(async (db) => {
		await db.put(uri, ttml);
		writtenUris.add(uri);
		storedUris.add(uri);
		await trimEntries(db);
		debug("spicy", `handed over the lyrics (${ttml.length} characters) for`, uri);
	});
}

// Looks up the lyrics of the song behind a placeholder URI and stores them in Spicy Lyrics' database. Never rejects.
function lookup(uri) {
	if (!spicyEnabled() || typeof uri !== "string" || !uri.startsWith("spotify:local:") || doneUris.has(uri)) return Promise.resolve();
	if (Date.now() - (failedAtMs.get(uri) ?? 0) < SPICY_RETRY_MS) return Promise.resolve();
	let job = lookups.get(uri);
	if (!job) {
		job = provideNow(uri)
			.catch((error) => {
				failedAtMs.set(uri, Date.now());
				console.warn("[Synthesis Spicetify] could not hand the lyrics to Spicy Lyrics", error);
			})
			.finally(() => lookups.delete(uri));
		lookups.set(uri, job);
	}
	return job;
}

// `beforeStart`: the song has not started yet (it is being played or queued), so Spicy Lyrics will find the lyrics
// when it starts.
export function provideSpicyLyrics(uri, { beforeStart = false } = {}) {
	const job = lookup(uri);
	return beforeStart ? job.then(() => markReady(uri)) : job;
}

// Like provideSpicyLyrics, but resolves after `ms` at the latest: Spicy Lyrics only reads its database when the
// song changes, so a song waits for its lyrics a moment, but not for a slow LRCLIB.
export function provideSpicyLyricsBefore(uri, ms = SPICY_WAIT_MS) {
	const job = provideSpicyLyrics(uri, { beforeStart: true });
	if (!spicyEnabled()) return job;
	let timer;
	const limit = new Promise((resolve) => (timer = setTimeout(resolve, ms)));
	return Promise.race([job, limit]).finally(() => clearTimeout(timer));
}

// Called on every state change: the track that is active now gets its lyrics too (a restored or saved track did not
// pass through playPlaceholder). Spicy Lyrics may already have looked it up then; reopening its view finds them.
export function syncSpicyLyrics() {
	// Marks the time a Synthesis track is active, for the style that hides Spicy Lyrics' local file notice.
	globalThis.document?.body?.classList.toggle("ss-track-active", Boolean(state.current) && state.status !== "idle");
	if (!state.current || state.status === "idle" || !state.placeholderUri) return;
	void provideSpicyLyrics(state.placeholderUri);
}

// Turning the setting off takes everything back out.
export async function clearSpicyLyrics() {
	doneUris.clear();
	failedAtMs.clear();
	absentAt = 0;
	storedUris.clear();
	if (presentUris.size) {
		presentUris.clear();
		notifyChange();
	}
	await usingSpicyDb((db) => removeOurEntries(db)).catch((error) => console.warn("[Synthesis Spicetify] could not clean up Spicy Lyrics' database", error));
}
