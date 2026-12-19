import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import "./helpers/browser.mjs";
import { ALL_PAGE_MIX } from "../src/constants.js";
import { extendAllPage, matchKind, mixedNeeded, refillQueues, startAllPage } from "../src/ui/search/mix.js";
import { search } from "../src/ui/search/state.js";

beforeEach(() => {
	search.query = "ado";
});

const songs = (n, from = 0) => Array.from({ length: n }, (_, i) => ({ id: `s${from + i}`, title: `song ${from + i}` }));
const named = (prefix, n) => Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i + 1}`, name: `${prefix === "p" ? "Mix of" : "Cover of"} Ado ${i + 1}` }));
const positions = (rows, kind) => rows.flatMap((row, i) => (row.kind === kind ? [i] : []));

// --- matchKind ---------------------------------------------------------------------------------------------

test("a result is relevant when its name has every word of the query", () => {
	search.query = "ado best";
	const results = [{ id: "1", name: "Ado Best Hits" }, { id: "2", name: "Ado" }, { id: "3", name: "The best of Ado" }];
	assert.deepEqual(matchKind("playlists", results).relevant.map((r) => r.id), ["1", "3"]);
});

test("names are compared after normalising width, case and punctuation", () => {
	search.query = "ＡＤＯ!";
	assert.equal(matchKind("playlists", [{ id: "1", name: "ado mix" }]).relevant.length, 1);
});

test("an empty query matches nothing", () => {
	search.query = "  ";
	assert.deepEqual(matchKind("playlists", [{ id: "1", name: "anything" }]).relevant, []);
});

test("an album also matches by its artist", () => {
	const album = { id: "1", name: "Kyougen", author: "Ado" };
	assert.deepEqual(matchKind("albums", [album]).relevant, [album]);
});

test("an artist named like the query is the top candidate, ahead of one that merely starts with it", () => {
	const [adonis, exact, band] = [{ id: "1", name: "Adonis" }, { id: "2", name: "Ado" }, { id: "3", name: "Ado Band" }];
	const match = matchKind("artists", [adonis, exact, band]);
	assert.equal(match.top, exact);
	assert.equal(match.strength, 2);
	assert.equal(match.anchor, exact);
	assert.deepEqual(match.relevant, [adonis, exact, band]);
});

test("without an exact match an artist that starts with the query is the candidate", () => {
	const [hado, adonis, band] = [{ id: "1", name: "Hado" }, { id: "2", name: "Adonis" }, { id: "3", name: "Ado Band" }];
	const match = matchKind("artists", [hado, adonis, band]);
	assert.equal(match.top, adonis);
	assert.equal(match.strength, 1);
});

test("with neither, there is no candidate and the first relevant result is the anchor", () => {
	const hado = { id: "1", name: "Hado" };
	const match = matchKind("artists", [{ id: "0", name: "Unrelated" }, hado]);
	assert.equal(match.top, undefined);
	assert.equal(match.strength, 0);
	assert.equal(match.anchor, hado);
});

test("a kind that may never be the top result has no candidate even for an exact name", () => {
	assert.equal(ALL_PAGE_MIX.playlists.top, null);
	const exact = { id: "1", name: "Ado" };
	const match = matchKind("playlists", [exact]);
	assert.equal(match.top, undefined);
	assert.equal(match.anchor, exact);
});

// --- mixedNeeded -------------------------------------------------------------------------------------------

test("mixedNeeded counts how many results of a kind a list of that many rows takes", () => {
	for (const kind of ["playlists", "artists", "albums"]) {
		const { first, gap } = ALL_PAGE_MIX[kind];
		assert.equal(mixedNeeded(kind, 0), 0, kind);
		assert.equal(mixedNeeded(kind, first - 1), 0, kind);
		assert.equal(mixedNeeded(kind, first), 1, kind);
		assert.equal(mixedNeeded(kind, first + gap - 1), 1, kind);
		assert.equal(mixedNeeded(kind, first + gap), 2, kind);
		assert.equal(mixedNeeded(kind, first + 5 * gap), 6, kind);
	}
});

// --- startAllPage ------------------------------------------------------------------------------------------

test("the top result is the best match over all kinds", () => {
	const state = startAllPage(songs(5), { artists: [{ id: "a1", name: "Ado Band" }, { id: "a2", name: "Ado" }], playlists: named("p", 2) }, []);
	assert.equal(state.top.kind, "artists");
	assert.equal(state.top.item.id, "a2");
	assert.equal(state.songsUsed, 0, "the top result is not a song");
});

test("without a match the first song is the top result and is not listed again", () => {
	const list = songs(5);
	const state = startAllPage(list, {}, []);
	assert.deepEqual(state.top, { kind: "songs", item: list[0] });
	assert.equal(state.songsUsed, 1);
	assert.deepEqual(state.rows, []);
});

test("without songs or matches there is no top result", () => {
	assert.equal(startAllPage([], {}, []).top, null);
});

test("the top result does not come back in the queue", () => {
	const state = startAllPage(songs(5), { artists: [{ id: "a1", name: "Ado" }, { id: "a2", name: "Ado Two" }] }, []);
	assert.deepEqual(state.queue.artists.map((a) => a.id), ["a2"]);
});

test("related artists are queued after the first `limit` of the artists' own", () => {
	const found = { artists: [{ id: "a0", name: "Ado" }, ...["a1", "a2", "a3", "a4"].map((id) => ({ id, name: `Cover of Ado ${id}` }))] };
	const related = [{ id: "r1", name: "Someone Else" }, { id: "r2", name: "Another" }];
	const state = startAllPage(songs(5), found, related);
	assert.equal(ALL_PAGE_MIX.artists.limit, 2);
	assert.equal(ALL_PAGE_MIX.artists.related, 1);
	// a0 is the top result; its own results a1, a2 come first, then one related artist (r2 is over the limit), then the rest.
	assert.deepEqual(state.queue.artists.map((a) => a.id), ["a1", "a2", "r1", "a3", "a4"]);
});

test("a related artist that is already in the results is not queued twice", () => {
	const found = { artists: [{ id: "a1", name: "Cover of Ado 1" }] };
	const state = startAllPage(songs(5), found, [{ id: "a1", name: "Cover of Ado 1" }, { id: "r2", name: "Other" }]);
	assert.deepEqual(state.queue.artists.map((a) => a.id), ["a1", "r2"]);
});

// --- extendAllPage -----------------------------------------------------------------------------------------

test("a kind goes in after `first` rows, then every `gap` rows", () => {
	const list = songs(80);
	const found = { artists: named("a", 5) };
	const state = startAllPage(list, found, []);
	extendAllPage(state, list, found, false);
	const { first, gap } = ALL_PAGE_MIX.artists;
	assert.deepEqual(positions(state.rows, "artists").slice(0, 4), [first, first + gap, first + 2 * gap, first + 3 * gap]);
	assert.equal(state.rows.filter((r) => r.kind === "songs").length, 79, "every song except the top result is a row");
});

test("two kinds that want different places keep their own rhythm", () => {
	const list = songs(60);
	const found = { artists: named("a", 3), playlists: named("p", 3) };
	const state = startAllPage(list, found, []);
	extendAllPage(state, list, found, false);
	assert.equal(state.rows[ALL_PAGE_MIX.artists.first].kind, "artists");
	assert.equal(state.rows[ALL_PAGE_MIX.playlists.first].kind, "playlists");
	assert.deepEqual(positions(state.rows, "playlists").slice(0, 2), [16, 28]);
});

test("a result is never mixed in beyond the songs that are loaded, unless the list is final", () => {
	const list = songs(8);
	const found = { playlists: named("p", 1) };
	const open = startAllPage(list, found, []);
	extendAllPage(open, list, found, false);
	assert.equal(open.rows.length, 7);
	assert.deepEqual(positions(open.rows, "playlists"), []);

	const final = startAllPage(list, found, []);
	extendAllPage(final, list, found, true);
	assert.equal(final.rows.length, 8);
	assert.deepEqual(positions(final.rows, "playlists"), [7], "a short list still gets it, at the end");
});

test("on a final list only as many results of a kind as `limit` allows are added at the end", () => {
	const list = songs(8);
	const found = { playlists: named("p", 4) };
	const state = startAllPage(list, found, []);
	extendAllPage(state, list, found, true);
	assert.equal(ALL_PAGE_MIX.playlists.limit, 2);
	assert.equal(positions(state.rows, "playlists").length, 2);
});

test("rows that are on the list never move when more songs arrive", () => {
	const found = { artists: named("a", 6), playlists: named("p", 6) };
	const state = startAllPage(songs(30), found, []);
	extendAllPage(state, songs(30), found, false);
	const before = state.rows.slice();
	extendAllPage(state, songs(70), found, false);
	assert.deepEqual(state.rows.slice(0, before.length), before);
	assert.ok(state.rows.length > before.length);
	assert.equal(new Set(state.rows.map((r) => `${r.kind}:${r.item.id}`)).size, state.rows.length, "no row is listed twice");
});

test("extending again with nothing new changes nothing", () => {
	const list = songs(40);
	const found = { artists: named("a", 3) };
	const state = startAllPage(list, found, []);
	extendAllPage(state, list, found, false);
	const before = state.rows.slice();
	extendAllPage(state, list, found, false);
	assert.deepEqual(state.rows, before);
});

test("a result that arrives late goes in at the start of the new rows, not into the old ones", () => {
	const state = startAllPage(songs(40), {}, []);
	extendAllPage(state, songs(40), {}, false);
	const before = state.rows.slice();
	const found = { playlists: named("p", 1) };
	extendAllPage(state, songs(60), found, false);
	assert.deepEqual(state.rows.slice(0, before.length), before);
	assert.equal(state.rows[before.length].kind, "playlists");
});

test("after a late result the next one of its kind still keeps its distance", () => {
	const state = startAllPage(songs(40), {}, []);
	extendAllPage(state, songs(40), {}, false);
	const found = { playlists: named("p", 3) };
	extendAllPage(state, songs(100), found, false);
	const [first, second, third] = positions(state.rows, "playlists");
	assert.equal(first, 39, "the late result takes the first new row");
	assert.equal(second - first, ALL_PAGE_MIX.playlists.gap);
	assert.equal(third - second, ALL_PAGE_MIX.playlists.gap);
});

test("refillQueues adds only relevant results that were not taken yet", () => {
	const state = startAllPage(songs(5), {}, []);
	const irrelevant = { id: "x", name: "Nothing to do with it" };
	const [p1, p2] = named("p", 2);
	refillQueues(state, { playlists: [p1, irrelevant] });
	assert.deepEqual(state.queue.playlists, [p1]);
	refillQueues(state, { playlists: [p1, p2, irrelevant] });
	assert.deepEqual(state.queue.playlists, [p1, p2]);
});
