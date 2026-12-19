// Is a song available on Spotify? Asked of Spotify's own search, so the user's market applies.

import { trackKey } from "../playback/audio-cache.js";
import { normalizeText } from "../providers/youtube/client.js";

const known = new Map(); // track key -> boolean (kept in memory only)

// Brackets of any kind hold what differs between two uploads of a song: "(Official Video)", "【MV】", "(feat. X)".
const BRACKETS = /[(（［\[【〔「『<＜].*?[)）］\]】〕」』>＞]/gu;

export function stripBrackets(text) {
	return String(text ?? "").replace(BRACKETS, " ");
}

// The title with brackets and "feat. ..." left out, normalised. A title that is nothing but brackets is kept whole.
export function baseTitle(title) {
	const stripped = stripBrackets(title).replace(/\b(?:feat|ft)\.?\s.*$/iu, " ");
	return normalizeText(stripped) || normalizeText(title);
}

// Whether a track of this extension and a Spotify track ({ name, artists: [{ name }], duration_ms }) are the same song.
// The titles must agree (equal, or one inside the other when it is long enough to mean something) and so must the
// artists. A video's title often carries the artist ("Artist - Title"), so that counts as the artist, too.
export function sameSong(track, item) {
	const a = baseTitle(track.title);
	const b = baseTitle(item.name);
	if (!a || !b) return false;
	const exact = a === b;
	if (!exact && !(Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a)))) return false;
	const theirs = (item.artists ?? []).map((artist) => normalizeText(artist.name)).filter((name) => name.length >= 2);
	const mine = (track.artists ?? []).map(normalizeText).filter((name) => name.length >= 2);
	const whole = normalizeText(track.title);
	if (theirs.some((name) => whole.includes(name) || mine.some((own) => own.includes(name) || name.includes(own)))) return true;
	// An artist written another way (romaji, a channel name) is still the same song when the title and the length agree.
	return exact && track.durationMs > 0 && item.duration_ms > 0 && Math.abs(track.durationMs - item.duration_ms) <= 3000;
}

// Spotify's own search (the one behind its search page), asked through the client instead of api.spotify.com/v1:
// that Web API can answer 429 for the whole client, and this is a separate route. The reply is shaped like the Web API's
// track objects ({ name, artists: [{ name }], duration_ms }), which is what sameSong() reads.
const TOP_RESULTS = 10;

async function searchSpotify(query) {
	const res = await Spicetify.GraphQL.Request(Spicetify.GraphQL.Definitions.searchModalResults, {
		searchTerm: query,
		offset: 0,
		limit: TOP_RESULTS,
		numberOfTopResults: TOP_RESULTS,
		includeAudiobooks: false,
		includeArtistHasConcertsField: false,
		includePreReleases: false,
		includeAuthors: false,
	});
	// An error does not always reject: it can come back as a body without the results. Treating that as "no results"
	// would make every song look like it is missing from Spotify, so throw instead.
	const entries = res?.data?.searchV2?.topResultsV2?.itemsV2;
	if (res?.errors?.length || !Array.isArray(entries)) {
		throw new Error(`Spotify search failed: ${res?.errors?.[0]?.message ?? "no results in response"}`);
	}
	return entries
		.map((entry) => entry?.item?.data)
		.filter((data) => data?.__typename === "Track" && data.name)
		.map((data) => ({
			name: data.name,
			artists: (data.artists?.items ?? []).map((artist) => ({ name: artist?.profile?.name })).filter((artist) => artist.name),
			duration_ms: data.duration?.totalMilliseconds ?? 0,
		}));
}

// Resolves with true when Spotify has the song, false when it does not. Rejects when Spotify could not be asked: that
// says nothing about the song, so the caller must not take it for "not on Spotify".
export async function isOnSpotify(track) {
	const key = trackKey(track);
	if (known.has(key)) return known.get(key);
	const query = [stripBrackets(track.title), track.artists?.[0]].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
	const items = await searchSpotify(query);
	const found = items.some((item) => sameSong(track, item));
	known.set(key, found);
	return found;
}

// Up to `count` songs from the user's most recent Liked Songs, picked at random, as { name, artists, duration_ms }.
// Read from the client's own library, not from api.spotify.com/v1/me/tracks (see searchSpotify).
export async function likedSongs(count) {
	const result = await Spicetify.Platform.LibraryAPI.getTracks({ limit: 50, offset: 0 });
	const songs = (result?.items ?? [])
		.map((track) => ({
			name: track?.name,
			artists: (track?.artists?.length ? track.artists : [track?.album?.artist]).filter((artist) => artist?.name),
			duration_ms: track?.duration?.milliseconds ?? 0,
		}))
		.filter((song) => song.name && song.artists.length);
	for (let i = songs.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[songs[i], songs[j]] = [songs[j], songs[i]];
	}
	return songs.slice(0, count);
}
