// The kinds of results of the search page. Everything that tells one kind from another sits here, so that adding
// one means implementing its search on the services, writing its card and row, and listing it below
// (and in ALL_PAGE_MIX, to mix it into the "All" page). The order is the order of the filter buttons.
//   path      the last part of Spotify's route for this filter (/search/<query>/<path>)
//   label     i18n key of the filter's name
//   empty     i18n key of the message for a search that found nothing
//   supports  whether a service can search for this kind
//   search    the paged search session of a service: { take(n), hasMore }
//   name      the text of a result that the query is compared with
//   card      a result as a card of the grid on its own page (songs have a table instead: see songRow)
//   row       a result among the rows of the "All" page
//   topRow    a result as the top result card of the "All" page
//   related   the results related to a top result (optional): a promise, or nothing if the service has none

import { ALL_PAGE_MIX } from "../../constants.js";
import { providers } from "../../providers/index.js";
import { artistCard, artistRow, songRow, topArtistRow, topResultRow, trackRow } from "./rows.js";
import { createPlaylistSearchOf, playlistCard, playlistRow, topPlaylistRow } from "./playlist.js";
import { search, shownService } from "./state.js";

export const KINDS = {
	songs: {
		path: "tracks",
		label: "kindSongs",
		empty: "noResults",
		supports: () => true,
		search: (id, query) => providers[id].createSearch(query),
		card: songRow,
		row: trackRow,
		topRow: topResultRow
	},
	playlists: {
		path: "playlists",
		label: "kindPlaylists",
		empty: "noPlaylistResults",
		supports: (provider) => Boolean(provider.createPlaylistSearch),
		search: createPlaylistSearchOf,
		name: (playlist) => playlist.name,
		card: playlistCard,
		row: playlistRow,
		topRow: topPlaylistRow
	},
	artists: {
		path: "artists",
		label: "kindArtists",
		empty: "noArtists",
		supports: (provider) => Boolean(provider.createArtistSearch),
		search: (id, query) => providers[id].createArtistSearch(query),
		name: (artist) => artist.name,
		card: artistCard,
		row: artistRow,
		topRow: topArtistRow,
		related: (provider, artist) => provider.relatedArtists?.(artist)
	},
	// An album is opened and played like a playlist, so it shares the cards of playlists. It is compared with the
	// query by its artist as well as its name, so that a search for an artist also brings up the artist's albums.
	albums: {
		path: "albums",
		label: "kindAlbums",
		empty: "noAlbumResults",
		supports: (provider) => Boolean(provider.createAlbumSearch),
		search: (id, query) => providers[id].createAlbumSearch(query),
		name: (album) => [album.name, album.author].filter(Boolean).join(" "),
		card: playlistCard,
		row: playlistRow,
		topRow: topPlaylistRow
	}
};

export const KIND_IDS = Object.keys(KINDS);
// The kinds that are mixed into the songs of the "All" page, in the order of KINDS.
export const MIXED = KIND_IDS.filter((kind) => kind !== "songs" && ALL_PAGE_MIX[kind]);
// The kind whose top result the related results are looked up for.
export const RELATED_KIND = MIXED.find((kind) => KINDS[kind].related);
export const kindOfPath = (path) => KIND_IDS.find((kind) => KINDS[kind].path === path);

// The kinds of results the shown page is made of: "All" shows the songs and what is mixed into them (of the
// kinds that the shown service can search for), the other pages one kind each.
export function shownTypes() {
	if (search.kind !== "all") return [search.kind];
	const provider = providers[shownService()];
	return ["songs", ...MIXED.filter((kind) => KINDS[kind].supports(provider))];
}
