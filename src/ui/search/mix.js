// The "All" page as one list, like Spotify's: the top result card, then the songs with the other kinds of
// results mixed in (see ALL_PAGE_MIX for what is tuned). YouTube Music ranks every kind in a separate search, so
// there is no common score to sort by. Instead a result counts as relevant when its name contains every word of
// the query (the others stay on their own page), and each kind goes in at places of its own, far apart, so that
// no kind pushes the best songs away.

import { ALL_PAGE_MIX, ALL_PAGE_ROWS } from "../../constants.js";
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

// songs: the songs found; found: kind -> its results (empty for a search that failed or is not done);
// related: the results related to the top one. Returns { top, rows, more }, where top and each row are { kind, item }.
export function buildAllPage(songs, found, related) {
	const matches = Object.fromEntries(MIXED.map((kind) => [kind, matchKind(kind, found[kind] ?? [])]));
	let top = null;
	for (const kind of MIXED) {
		const { top: item, strength } = matches[kind];
		if (item && (!top || strength > top.strength)) top = { kind, item, strength };
	}
	if (!top && songs.length) top = { kind: "songs", item: songs[0] };

	const taken = new Set();
	const keyOf = (kind, item) => `${kind}:${item.id}`;
	if (top && top.kind !== "songs") taken.add(keyOf(top.kind, top.item));
	// The first `limit` results that are not on the page yet.
	const pick = (kind, results, limit) => {
		const picked = [];
		for (const item of results) {
			if (picked.length >= limit) break;
			if (taken.has(keyOf(kind, item))) continue;
			taken.add(keyOf(kind, item));
			picked.push(item);
		}
		return picked;
	};

	// Where each result goes in: the first one after `first` rows, then one every `gap` rows.
	const mixed = [];
	for (const kind of MIXED) {
		const { limit, first, gap, related: relatedLimit = 0 } = ALL_PAGE_MIX[kind];
		const items = pick(kind, matches[kind].relevant, limit);
		if (kind === RELATED_KIND) {
			// The result the related ones were looked up for (and anything already listed) is not shown a second time.
			const { anchor } = matches[kind];
			if (anchor) taken.add(keyOf(kind, anchor));
			items.push(...pick(kind, related, relatedLimit));
		}
		items.forEach((item, i) => mixed.push({ kind, item, at: first + i * gap }));
	}
	mixed.sort((a, b) => a.at - b.at); // stable: kinds that want the same place keep the order of KINDS

	const rows = songs.slice(top?.kind === "songs" ? 1 : 0).map((item) => ({ kind: "songs", item }));
	let last = -1;
	for (const { kind, item, at } of mixed) {
		// Never before the one mixed in last, and never beyond the end of the rows.
		last = Math.min(Math.max(at, last + 1), rows.length);
		rows.splice(last, 0, { kind, item });
	}
	const shown = rows.slice(0, ALL_PAGE_ROWS);
	return { top, rows: shown, more: rows.length > shown.length };
}
