// Registry of the music services, and what is done to all of them at once.

import { isSpotify, openSpotifyPage } from "../handoff/native.js";
import { resetCurl } from "../net/curl.js";
import { openExternal } from "../util.js";
import { archive } from "./archive/provider.js";
import { niconico } from "./niconico/provider.js";
import { soundcloud } from "./soundcloud/provider.js";
import { youtube } from "./youtube/provider.js";

// Registry of the music services. Everything that belongs to one service sits behind this interface, so
// that adding a service means implementing it (its definition is <id>/provider.js) and listing it here:
//   id, label              the id (also the id of its search tab) and the name shown to the user
//   tag                    prefix of its placeholders' identity, "<tag>.<id>" ("" = the bare ID, see placeholderTitle)
//   artist                 the artist tag for a track without artists
//   idPattern              what one of its track IDs looks like (recognises a title tag, refuses bad IDs)
//   search(query, limit)   one-off search, resolves with tracks
//   createSearch(query)    paged search session { take(n), hasMore }
//   createArtistSearch(query)  the same for artists: { provider, id, name, detail, thumbnail, url? } (detail: subscribers, followers...)
//   fetchAudio(track, hooks), streamable   download (see getAudioJob); streamable = reports onStart / onChunk
//   openUrl(track)         the track's page on the service
//   openArtistUrl(artist)  the artist's page on the service
// Optional:
//   createPlaylistSearch(query)     paged search session of playlists: { provider, id, name, detail, thumbnail, url? }
//   createPlaylistTracks(playlist)  paged session of the tracks of one playlist (take(n), hasMore)
//   openPlaylistUrl(playlist)       the playlist's page on the service
//   createAlbumSearch(query)        the same for albums: { provider, id, name, isAlbum: true, author, year, count, thumbnail, url? }
//   createAlbumTracks(album)        paged session of the tracks of one album (take(n), hasMore)
//   openAlbumUrl(album)             the album's page on the service
//                                   (an album is opened and played like a playlist, see createTracksOf)
//   openVideo(track, signal)        the video of the track for the video card (see video/source.js)
//   artistTracks(artist)   the artist's most popular tracks, best first (what the play button of an artist plays)
//   fetchComments(track, cursor)    one page of comments: { comments: [{ author, text, at, meta, avatar? }], next, follow? }
//   recommend(track)       the tracks the service itself would play next, best first (see queueRecommendation)
//   relatedArtists(artist) artists similar to this one, best first (mixed into the "All" search page)
//   fetchDisplay(id)       title, artist, album and cover of an ID, for when no stored track data is left
//   fallbackThumbnail(id)  { url, letterbox } cover derived from the ID alone
//   resizeThumbnail(url, size)   a cover URL at another size, or null if not this service's
//   ownTabOnly             left out of the merged "All services" tab
//   reset(), warmUp(), diagnose(log, step)   network reset, idle-time warm-up, steps of the connection test
export const DEFAULT_PROVIDER = "youtube"; // the service whose placeholders carry no tag (bare IDs)
export const providers = { youtube, soundcloud, niconico, archive };

// Open the track, the artist, the playlist or the album on its service in the default external browser
// Spotify's own results have no service here: their page is opened inside the client instead.
export const openInBrowser = (track) => (isSpotify(track) ? openSpotifyPage(track.uri) : openExternal(providers[track.provider]?.openUrl(track)));
export const openArtistInBrowser = (artist) => (isSpotify(artist) ? openSpotifyPage(artist.uri) : openExternal(providers[artist.provider]?.openArtistUrl(artist)));
export const openPlaylistInBrowser = (playlist) => {
	if (isSpotify(playlist)) return openSpotifyPage(playlist.uri);
	const provider = providers[playlist.provider];
	openExternal((playlist.isAlbum ? provider?.openAlbumUrl : provider?.openPlaylistUrl)?.(playlist));
};

// The paged session of the tracks of a playlist or an album (both are opened and played the same way), or
// undefined when the service cannot list them.
export function createTracksOf(playlist) {
	const provider = providers[playlist.provider];
	return (playlist.isAlbum ? provider?.createAlbumTracks : provider?.createPlaylistTracks)?.(playlist);
}

// Starts over with the network: the connection first, then whatever each service keeps of the old one.
export function resetNetwork() {
	resetCurl();
	for (const provider of Object.values(providers)) provider.reset?.();
}
