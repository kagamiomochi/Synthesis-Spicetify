// Word-synced lyrics from a Lyricsfile (https://github.com/tranxuanthang/lyricsfile), the YAML document LRCLIB
// returns next to its LRC lyrics. The format is still a draft, so anything unexpected yields null and the caller
// keeps the line-synced lyrics.

import { JSYAML_URL, MODULE_LOAD_TIMEOUT_MS } from "../constants.js";
import { withTimeout } from "../util.js";

const MAX_LENGTH = 300000; // characters; a song's Lyricsfile is far smaller
const GAP_SECONDS = 5; // a silence at least this long after a line gets a line of its own, like an empty LRC line
const LAST_WORD_SECONDS = 1; // how long the very last word lasts when the file gives no end for it

const isMs = (value) => Number.isFinite(value) && value >= 0;

// The parsed document -> [{ time, text, words?: [{ time, end, text }] }] in seconds, or null when the document
// has no usable word timing.
export function toWordLines(doc) {
	if (doc?.version !== "1.0" || !Array.isArray(doc.lines)) return null;
	// The draft does not say yet which way a global offset goes, so such a file is not used.
	if (doc.metadata?.offset_ms) return null;
	if (!doc.lines.every((line) => line && isMs(line.start_ms) && typeof line.text === "string")) return null;
	const source = [...doc.lines].sort((a, b) => a.start_ms - b.start_ms);
	const lines = [];
	let timed = false;
	source.forEach((line, i) => {
		const nextStart = source[i + 1]?.start_ms;
		const lineEnd = isMs(line.end_ms) ? line.end_ms : nextStart;
		const out = { time: line.start_ms / 1000, text: line.text.trim() };
		const words = Array.isArray(line.words) ? line.words : [];
		// The words must spell out the line, or drawing them would change the lyrics.
		const usable =
			words.length > 0 &&
			words.every((word) => word && isMs(word.start_ms) && typeof word.text === "string") &&
			words.map((word) => word.text).join("").trim() === out.text;
		if (usable) {
			// One "word" per line is line timing in disguise, so it alone does not make a file word-synced.
			if (words.length > 1) timed = true;
			out.words = words.map((word, j) => {
				const end = isMs(word.end_ms) ? word.end_ms : (words[j + 1]?.start_ms ?? lineEnd ?? word.start_ms + LAST_WORD_SECONDS * 1000);
				return { time: word.start_ms / 1000, end: end / 1000, text: word.text };
			});
		}
		lines.push(out);
		if (isMs(line.end_ms) && nextStart - line.end_ms >= GAP_SECONDS * 1000) lines.push({ time: line.end_ms / 1000, text: "" });
	});
	return timed ? lines : null;
}

let parser = null;

async function loadParser() {
	parser ??= withTimeout(import(JSYAML_URL), MODULE_LOAD_TIMEOUT_MS, "js-yaml").catch((error) => {
		parser = null; // try again next time
		throw error;
	});
	return parser;
}

// Lyricsfile text -> word lines, or null. Rejects when the YAML library cannot be loaded or the text is not YAML.
export async function parseLyricsfile(text) {
	if (typeof text !== "string" || !text || text.length > MAX_LENGTH) return null;
	const { load, JSON_SCHEMA } = await loadParser();
	return toWordLines(load(text, { schema: JSON_SCHEMA }));
}

// The word lines of a lyrics result, or null. The view, the card and Spicy Lyrics share one parse.
export function loadWordLines(result) {
	if (!result?.lyricsfile) return Promise.resolve(null);
	result.wordLines ??= parseLyricsfile(result.lyricsfile).catch((error) => {
		result.wordLines = undefined;
		throw error;
	});
	return result.wordLines;
}
