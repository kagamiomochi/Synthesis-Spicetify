// Merging the paged searches of several services into one, and telling the same song apart from a different one.

import { EVERY_TIMEOUT_MS } from "../../constants.js";
import { logWarn } from "../../log.js";
import { normalizeText } from "../../providers/youtube/client.js";
import { withTimeout } from "../../util.js";

const DURATION_TOLERANCE_MS = 3000;
// Words that only describe the upload. "cover", "remix", "live", "inst" and the like are deliberately
// not listed: they name a different recording, which must stay on the list.
const NOISE = /\b(?:official|music video|lyric video|video|audio|mv|pv|hd|4k)\b|公式|オフィシャル|ミュージックビデオ/g;

// A title without the upload noise. A bracket is dropped only when it holds nothing but noise, so that
// "(Official Audio)" goes and "(Official Instrumental)" keeps its "instrumental".
function cleanTitle(title) {
	const text = String(title ?? "")
		.normalize("NFKC")
		.toLowerCase()
		.replace(/[(\[【][^()\[\]【】]*[)\]】]/g, (part) => (normalizeText(part.replace(NOISE, " ")) ? part : " "));
	return normalizeText(normalizeText(text).replace(NOISE, " "));
}

// The title as a whole-word sequence without the artist names, unless nothing would be left.
function coreTitle(title, names) {
	let rest = ` ${title} `;
	for (const name of names) rest = rest.replace(` ${name} `, " ");
	return (rest.trim() || title).replace(/ /g, "");
}

// Whether two tracks of different services are very likely the same recording. It errs on the side of "no":
// showing a song twice is harmless, hiding a different one is not. All of these must hold:
// the lengths are close, an artist of one is credited or named in the title of the other, and the titles
// are equal once the upload noise and the artist names are removed.
export function isSameTrack(a, b) {
	if (a.provider === b.provider) return false; // each service handles its own duplicates
	if (!a.durationMs || !b.durationMs || Math.abs(a.durationMs - b.durationMs) > DURATION_TOLERANCE_MS) return false;
	const namesOf = (track) => (track.artists ?? []).map(normalizeText).filter((name) => name.length > 1);
	const [namesA, namesB] = [namesOf(a), namesOf(b)];
	const [titleA, titleB] = [cleanTitle(a.title), cleanTitle(b.title)];
	const names = [...namesA, ...namesB];
	const credited = (list, others, title) => list.some((name) => others.includes(name) || ` ${title} `.includes(` ${name} `));
	if (!credited(namesA, namesB, titleB) && !credited(namesB, namesA, titleA)) return false;
	const core = coreTitle(titleA, names);
	return core !== "" && core === coreTitle(titleB, names);
}

// Merges paged sessions ({ take(n), hasMore }) into one of the same shape. The services share no score, so
// their results are interleaved by rank, in the order the sessions are given (which is also their priority).
//   dedupe   drop tracks that another service already listed (see isSameTrack)
//   query    tracks holding every word of it go first within a batch
// A service that fails is left out. A slow one does not hold the others back: what it finds after
// timeoutMs is handed out by a later take().
export function mergeSessions(sessions, { dedupe = false, query = "", timeoutMs = EVERY_TIMEOUT_MS } = {}) {
	const sources = sessions.map((session, rank) => ({ session, rank, buffer: [], pending: null, ended: false, failed: false }));
	const words = normalizeText(query).split(" ").filter(Boolean);
	const shown = []; // tracks handed out so far
	let lastError = null;

	const canFetch = (source) => !source.ended && !source.failed && source.session.hasMore;
	const alive = (source) => source.buffer.length > 0 || Boolean(source.pending) || canFetch(source);

	function fetchFrom(source, count) {
		source.pending ??= source.session
			.take(count)
			.then(
				(items) => {
					source.buffer.push(...items.map((item) => ({ item, rank: source.rank })));
					if (!items.length) source.ended = true;
				},
				(error) => {
					source.failed = true;
					lastError = error;
					logWarn("a service was left out of the merged search", error);
				}
			)
			.finally(() => (source.pending = null));
		return source.pending;
	}

	async function fill(count) {
		const open = sources.filter((source) => source.pending || canFetch(source));
		const share = Math.ceil(count / Math.max(1, open.length));
		const running = open.filter((source) => source.pending || source.buffer.length < share).map((source) => fetchFrom(source, share - source.buffer.length));
		if (!running.length) return;
		await withTimeout(Promise.all(running), timeoutMs, "merged search").catch(() => {});
		// With nothing to show yet, wait for the first one that brings something.
		while (!sources.some((source) => source.buffer.length)) {
			const waiting = sources.map((source) => source.pending).filter(Boolean);
			if (!waiting.length) return;
			await Promise.race(waiting);
		}
	}

	function drain(count) {
		const batch = [];
		while (batch.length < count && sources.some((source) => source.buffer.length)) {
			for (const source of sources) {
				if (batch.length >= count || !source.buffer.length) continue;
				const entry = source.buffer.shift();
				if (!dedupe) {
					batch.push(entry);
					continue;
				}
				if (shown.some((track) => isSameTrack(track, entry.item))) continue;
				const twin = batch.findIndex((other) => isSameTrack(other.item, entry.item));
				if (twin < 0) batch.push(entry);
				// Keep the place of the higher ranked one, but play the preferred service's track.
				else if (entry.rank < batch[twin].rank) batch[twin] = entry;
			}
		}
		const items = batch.map((entry) => entry.item);
		if (dedupe) shown.push(...items);
		if (!words.length) return items;
		const matches = (track) => {
			const haystack = normalizeText([track.title, ...(track.artists ?? []), track.album].join(" "));
			return words.every((word) => haystack.includes(word));
		};
		return [...items.filter(matches), ...items.filter((item) => !matches(item))];
	}

	return {
		get hasMore() {
			return sources.some(alive);
		},
		async take(count) {
			// A batch can consist of duplicates only, so go on until something is left or nothing is.
			for (;;) {
				await fill(count);
				const items = drain(count);
				if (items.length) return items;
				if (!sources.some(alive)) break;
			}
			if (lastError && sources.every((source) => source.failed)) {
				for (const source of sources) source.failed = false; // so that "retry" asks them again
				throw lastError;
			}
			return [];
		}
	};
}
