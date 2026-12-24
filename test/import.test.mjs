import "./helpers/browser.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const { parseTrackList } = await import("../src/import/parse.js");
const { rankMatches } = await import("../src/import/match.js");

test("reads a Tune My Music CSV, including free-text rows", () => {
	const csv = '\uFEFFTrack name,Artist name,Album,Playlist name,Type,ISRC\r\n"Say ""Hi"", Again",A,,Mine,Playlist,\r\n"Queen - Bohemian Rhapsody - Remastered 2011",,,Mine,Playlist,\r\n';
	assert.deepEqual(parseTrackList(csv), [
		{ artist: "A", title: 'Say "Hi", Again', playlist: "Mine" },
		{ artist: "Queen", title: "Bohemian Rhapsody - Remastered 2011", playlist: "Mine" },
	]);
});

test("reads plain lines", () => {
	assert.deepEqual(parseTrackList("YOASOBI - 夜に駆ける\n\nJust a title\n"), [
		{ artist: "YOASOBI", title: "夜に駆ける", playlist: "" },
		{ artist: "", title: "Just a title", playlist: "" },
	]);
});

test("prefers the original and only ticks a confident match", () => {
	const wanted = { artist: "YOASOBI", title: "夜に駆ける" };
	const ranked = rankMatches(wanted, [
		{ title: "夜に駆ける 歌ってみた", artists: ["someone"] },
		{ title: "夜に駆ける", artists: ["YOASOBI"] },
	]);
	assert.equal(ranked[0].track.artists[0], "YOASOBI");
	assert.equal(ranked[0].confident, true);
	assert.equal(ranked[1].confident, false);
});
