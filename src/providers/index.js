// Registry of the music services, and what is done to all of them at once.

import { isSpotify, openSpotifyPage } from "../handoff/native.js";
import { resetCurl } from "../net/curl.js";
import { archiveResetCache } from "./archive/api.js";
import { archiveDiagnose } from "./archive/diagnose.js";
import { archiveArtistTracks, archiveFetchDisplay, archiveOpenAlbumUrl, archiveOpenArtistUrl, archiveOpenUrl, archiveRecommend, archiveSearch, createArchiveAlbumSearch, createArchiveAlbumTracks, createArchiveArtistSearch, createArchiveSearch } from "./archive/search.js";
import { archiveFetchAudio } from "./archive/stream.js";
import { openExternal } from "../util.js";
import { soundcloudResizeThumbnail } from "./soundcloud/api.js";
import { soundcloudFetchComments } from "./soundcloud/comments.js";
import { soundcloudDiagnose } from "./soundcloud/diagnose.js";
import { createSoundcloudAlbumSearch, createSoundcloudArtistSearch, createSoundcloudPlaylistSearch, createSoundcloudPlaylistTracks, createSoundcloudSearch, soundcloudArtistTracks, soundcloudFetchDisplay, soundcloudOpenArtistUrl, soundcloudOpenPlaylistUrl, soundcloudOpenUrl, soundcloudRecommend, soundcloudSearch } from "./soundcloud/search.js";
import { soundcloudFetchAudio } from "./soundcloud/stream.js";
import { niconicoFetchComments } from "./niconico/comments.js";
import { niconicoDiagnose } from "./niconico/diagnose.js";
import { createNiconicoArtistSearch, createNiconicoPlaylistSearch, createNiconicoPlaylistTracks, createNiconicoSearch, niconicoArtistTracks, niconicoFetchDisplay, niconicoOpenArtistUrl, niconicoOpenPlaylistUrl, niconicoOpenUrl, niconicoRecommend, niconicoSearch } from "./niconico/search.js";
import { niconicoFetchAudio } from "./niconico/stream.js";
import { niconicoOpenVideo, youtubeOpenVideo } from "../video/source.js";
import { youtubeFetchAudio, youtubeReset } from "./youtube/audio.js";
import { getInnertube, resizeThumbnail } from "./youtube/client.js";
import { youtubeFetchComments } from "./youtube/comments.js";
import { youtubeDiagnose } from "./youtube/diagnose.js";
import { createYoutubeAlbumSearch, createYoutubeAlbumTracks, createYoutubeArtistSearch, createYoutubePlaylistSearch, createYoutubePlaylistTracks, createYoutubeSearch, youtubeArtistTracks, youtubeFetchDisplay, youtubeOpenAlbumUrl, youtubeOpenArtistUrl, youtubeOpenPlaylistUrl, youtubeOpenUrl, youtubeRecommend, youtubeRelatedArtists, youtubeSearch, youtubeThumbnail } from "./youtube/search.js";

// Registry of the music services. Everything that belongs to one service sits behind this interface, so
// that adding a service means implementing it and listing it here:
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
export const providers = {
	youtube: {
		id: "youtube",
		label: "YouTube Music",
		tag: "",
		artist: "YouTube",
		idPattern: /^[\w-]{11}$/,
		search: youtubeSearch,
		createSearch: createYoutubeSearch,
		createArtistSearch: createYoutubeArtistSearch,
		createPlaylistSearch: createYoutubePlaylistSearch,
		createPlaylistTracks: createYoutubePlaylistTracks,
		openPlaylistUrl: youtubeOpenPlaylistUrl,
		createAlbumSearch: createYoutubeAlbumSearch,
		createAlbumTracks: createYoutubeAlbumTracks,
		openAlbumUrl: youtubeOpenAlbumUrl,
		artistTracks: youtubeArtistTracks,
		recommend: youtubeRecommend,
		relatedArtists: youtubeRelatedArtists,
		fetchComments: youtubeFetchComments,
		fetchAudio: youtubeFetchAudio,
		openVideo: youtubeOpenVideo,
		// fetchAudio reports onStart(mime) and onChunk(bytes) while downloading.
		streamable: true,
		openUrl: youtubeOpenUrl,
		openArtistUrl: youtubeOpenArtistUrl,
		fetchDisplay: youtubeFetchDisplay,
		fallbackThumbnail: (id) => ({ url: youtubeThumbnail(id), letterbox: true }),
		resizeThumbnail: (url, size) => (/=w\d+-h\d+/.test(url) ? resizeThumbnail(url, size) : null),
		reset: youtubeReset,
		warmUp: () => getInnertube(),
		diagnose: youtubeDiagnose,
	},
	soundcloud: {
		id: "soundcloud",
		label: "SoundCloud",
		tag: "sc",
		artist: "SoundCloud",
		idPattern: /^\d{1,20}$/,
		search: soundcloudSearch,
		createSearch: createSoundcloudSearch,
		createArtistSearch: createSoundcloudArtistSearch,
		createPlaylistSearch: createSoundcloudPlaylistSearch,
		createPlaylistTracks: createSoundcloudPlaylistTracks,
		openPlaylistUrl: soundcloudOpenPlaylistUrl,
		createAlbumSearch: createSoundcloudAlbumSearch,
		createAlbumTracks: createSoundcloudPlaylistTracks, // SoundCloud serves an album like a playlist
		openAlbumUrl: soundcloudOpenPlaylistUrl,
		artistTracks: soundcloudArtistTracks,
		recommend: soundcloudRecommend,
		fetchComments: soundcloudFetchComments,
		fetchAudio: soundcloudFetchAudio,
		// Reports bytes, or decoded PCM blocks for AAC (see PCM_STREAM_MIME).
		streamable: true,
		openUrl: soundcloudOpenUrl,
		openArtistUrl: soundcloudOpenArtistUrl,
		fetchDisplay: soundcloudFetchDisplay,
		resizeThumbnail: soundcloudResizeThumbnail,
		diagnose: soundcloudDiagnose,
	},
	niconico: {
		id: "niconico",
		label: "niconico",
		tag: "nico",
		artist: "niconico",
		idPattern: /^(?:sm|nm|so)\d{1,12}$/,
		search: niconicoSearch,
		createSearch: createNiconicoSearch,
		createArtistSearch: createNiconicoArtistSearch,
		createPlaylistSearch: createNiconicoPlaylistSearch,
		createPlaylistTracks: createNiconicoPlaylistTracks,
		openPlaylistUrl: niconicoOpenPlaylistUrl,
		artistTracks: niconicoArtistTracks,
		recommend: niconicoRecommend,
		fetchComments: niconicoFetchComments,
		fetchAudio: niconicoFetchAudio,
		openVideo: niconicoOpenVideo,
		// Reports bytes, or decoded PCM blocks for AAC (see PCM_STREAM_MIME).
		streamable: true,
		openUrl: niconicoOpenUrl,
		openArtistUrl: niconicoOpenArtistUrl,
		fetchDisplay: niconicoFetchDisplay,
		diagnose: niconicoDiagnose,
	},
	archive: {
		id: "archive",
		label: "Internet Archive",
		tag: "ia",
		artist: "Internet Archive",
		idPattern: /^[A-Za-z0-9][\w.-]{0,100}~[0-9a-f]{8}$/,
		search: archiveSearch,
		createSearch: createArchiveSearch,
		createArtistSearch: createArchiveArtistSearch,
		createAlbumSearch: createArchiveAlbumSearch,
		createAlbumTracks: createArchiveAlbumTracks,
		openAlbumUrl: archiveOpenAlbumUrl,
		artistTracks: archiveArtistTracks,
		recommend: archiveRecommend,
		fetchAudio: archiveFetchAudio,
		streamable: true,
		openUrl: archiveOpenUrl,
		openArtistUrl: archiveOpenArtistUrl,
		fetchDisplay: archiveFetchDisplay,
		reset: archiveResetCache,
		diagnose: archiveDiagnose,
		// Songs cost one request per item, which would slow down the merged "All services" tab.
		ownTabOnly: true,
	},
};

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
