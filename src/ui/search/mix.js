// The "All" page as one list, like Spotify's: the top result card, then the songs with the other kinds of
// results mixed in (see ALL_PAGE_MIX for what is tuned). The list scrolls on: every batch of songs that is loaded
// extends it, and the other kinds keep being mixed in at the same rate. YouTube Music ranks every kind in a separate search, so
// there is no common score to sort by. Instead a result counts as relevant when its name contains every word of
// the query (the others stay on their own page), and each kind goes in at places of its own, far apart, so that
// no kind pushes the best songs away.

import { ALL_PAGE_MIX } from "../../constants.js";
import { normalizeText } from "../../providers/youtube/client.js";
import { KINDS, MIXED, RELATED_KIND } from "./kinds.js";
import { search } from "./state.js";

// The results of one kind that match the query: the relevant ones, the best of them as a candidate for the top
// result (with how well it matches: 2 = named like the query, 1 = starts with it), and the anchor, the result
// that related results are looked up for (the candidate, else the first relevant one).
export function matchKind(kind, results) {
	const { relevance, top: mode } = ALL_PAGE_MIX[kind];
	const query = normalizeText(search.query);
	const words = query.split(" ").filter(Boolean);
	const named = (result) => normalizeText(KINDS[kind].name(result));
	const relevant = relevance === "any" ? results : results.filter((result) => words.length && words.every((word) => named(result).includes(word)));
	const exact = mode ? relevant.find((result) => named(result) === query) : undefined;
	const prefix = mode === "prefix" && !exact ? relevant.find((result) => named(result).startsWith(query)) : undefined;
	const top = exact ?? prefix;
	return { relevant, top, strength: exact ? 2 : prefix ? 1 : 0, anchor: top ?? relevant[0] };
}

const keyOf = (kind, item) => `${kind}:${item.provider}:${item.id}`;

// Adds the results that are relevant and not on the page yet to the end of the queue of each kind.
// found: kind -> its results (empty for a search that failed or is not done).
export function refillQueues(state, found) {
	for (const kind of MIXED) {
		for (const item of matchKind(kind, found[kind] ?? []).relevant) {
			if (state.taken.has(keyOf(kind, item))) continue;
			state.taken.add(keyOf(kind, item));
			state.queue[kind].push(item);
		}
	}
}

// How many queued results of a kind the list needs to be mixed in all the way down to `rows` rows.
export function mixedNeeded(kind, rows) {
	const { first, gap } = ALL_PAGE_MIX[kind];
	return rows < first ? 0 : Math.floor((rows - first) / gap) + 1;
}

// Starts the list for a new query. songs: the songs found; found: kind -> its results; related: the results related
// to the top one. The state is { top, rows, ... } where top and each row are { kind, item }; extendAllPage fills rows.
export function startAllPage(songs, found, related) {
	const matches = Object.fromEntries(MIXED.map((kind) => [kind, matchKind(kind, found[kind] ?? [])]));
	let top = null;
	for (const kind of MIXED) {
		const { top: item, strength } = matches[kind];
		if (item && (!top || strength > top.strength)) top = { kind, item, strength };
	}
	if (!top && songs.length) top = { kind: "songs", item: songs[0] };

	const taken = new Set();
	if (top && top.kind !== "songs") taken.add(keyOf(top.kind, top.item));
	const queue = {};
	for (const kind of MIXED) {
		const items = matches[kind].relevant.filter((item) => !taken.has(keyOf(kind, item)));
		items.forEach((item) => taken.add(keyOf(kind, item)));
		if (kind === RELATED_KIND) {
			// The related results come after the first `limit` of its own, the rest of its own after them.
			const { limit, related: relatedLimit = 0 } = ALL_PAGE_MIX[kind];
			const extra = related.filter((item) => !taken.has(keyOf(kind, item))).slice(0, relatedLimit);
			extra.forEach((item) => taken.add(keyOf(kind, item)));
			queue[kind] = [...items.slice(0, limit), ...extra, ...items.slice(limit)];
		} else {
			queue[kind] = items;
		}
	}
	return {
		top,
		rows: [],
		songsUsed: top?.kind === "songs" ? 1 : 0, // how many of the songs are on the list (the top result is not a row)
		taken,
		queue, // kind -> the results to mix in, in order
		placed: Object.fromEntries(MIXED.map((kind) => [kind, 0])), // kind -> how many of its queue are on the list
		lastAt: Object.fromEntries(MIXED.map((kind) => [kind, -Infinity])) // kind -> the row of the one that went in last
	};
}

// Adds the songs that are not on the list yet to its end, with the other kinds mixed in: the first result of a kind
// after `first` rows, then one every `gap` rows. Rows that are on the list already never move, so that a page that is
// on screen only grows. A result that comes late (its place is already behind us) goes in at the start of the new rows.
// final: there are no more songs to come. Then the first results of a kind (as many as `limit` and the related ones
// say) that did not find a place go to the end, so that a short list still has them; later ones are left out.
export function extendAllPage(state, songs, found, final) {
	refillQueues(state, found);
	const batch = songs.slice(state.songsUsed).map((item) => ({ kind: "songs", item }));
	state.songsUsed = songs.length;
	const start = state.rows.length;
	let last = -1;
	const blocked = new Set(); // kinds that wait for more songs
	for (;;) {
		// The kind whose next result wants the earliest place (the order of KINDS decides a tie).
		let next = null;
		for (const kind of MIXED) {
			if (blocked.has(kind)) continue;
			const item = state.queue[kind][state.placed[kind]];
			if (!item) continue;
			const { first, gap } = ALL_PAGE_MIX[kind];
			// Never behind the rows that are on the list, and always `gap` rows after the one of its kind before it.
			const at = Math.max(first + state.placed[kind] * gap, state.lastAt[kind] + gap, start);
			if (!next || at < next.at) next = { kind, item, at };
		}
		if (!next) break;
		const wanted = Math.max(next.at - start, last + 1);
		if (wanted > batch.length) {
			const { limit, related: relatedLimit = 0 } = ALL_PAGE_MIX[next.kind];
			const cap = limit + (next.kind === RELATED_KIND ? relatedLimit : 0);
			if (!final || state.placed[next.kind] >= cap) {
				blocked.add(next.kind);
				continue;
			}
		}
		last = Math.min(wanted, batch.length);
		batch.splice(last, 0, { kind: next.kind, item: next.item });
		state.placed[next.kind]++;
		state.lastAt[next.kind] = start + last;
	}
	state.rows.push(...batch);
}
