// Ranks search results against a missed track.

import { normalizeText } from "../providers/youtube/client.js";

// Versions that must not stand in for the original unless the list asked for them.
const VERSIONS = /\b(live|remix|cover(ed)?|karaoke|instrumental|acoustic|nightcore|sped up|slowed)\b|カラオケ|歌ってみた|弾いてみた|叩いてみた|ライブ|オフボーカル/i;

// The title without "(feat. ...)", "[Official Video]", "- Remastered 2011" and the like.
const core = (title) =>
	normalizeText(String(title).replace(/[([【（].*?[)\]】）]/g, " ").replace(/\s[-–—]\s.*(remaster|version|edit|mix|mono|stereo).*$/i, " ")) || normalizeText(title);

// Latin text has to match whole words; text without spaces (Japanese...) may match anywhere.
const contains = (hay, needle) =>
	needle.length > 1 && (/^[\p{Script=Latin}\p{N} ]+$/u.test(needle) ? ` ${hay} `.includes(` ${needle} `) : hay.includes(needle));

export function scoreMatch(wanted, found) {
	const title = core(wanted.title);
	const other = core(found.title);
	const titleScore = title === other ? 2 : contains(normalizeText(found.title), title) ? 1 : 0;
	const by = normalizeText([...(found.artists || []), found.title].join(" "));
	const artist = String(wanted.artist).split(/,|&|;|\//).map(normalizeText).some((name) => contains(by, name));
	const wrongVersion = VERSIONS.test(found.title) && !VERSIONS.test(wanted.title);
	return {
		score: titleScore * 2 + (artist ? 3 : 0) - (wrongVersion ? 2 : 0),
		// Only a confident match is ticked in advance.
		confident: titleScore > 0 && artist && !wrongVersion,
	};
}

// Best first; results of equal score keep the service's order.
export const rankMatches = (wanted, tracks) =>
	tracks.map((track) => ({ track, ...scoreMatch(wanted, track) })).sort((a, b) => b.score - a.score);
