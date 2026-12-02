// Registry of the music services, and what is done to all of them at once.

import { resetCurl } from "../net/curl.js";
import { soundcloudResizeThumbnail } from "./soundcloud/api.js";
import { soundcloudDiagnose } from "./soundcloud/diagnose.js";
import { createSoundcloudArtistSearch, createSoundcloudPlaylistSearch, createSoundcloudPlaylistTracks, createSoundcloudSearch, soundcloudArtistTracks, soundcloudFetchDisplay, soundcloudOpenArtistUrl, soundcloudOpenPlaylistUrl, soundcloudOpenUrl, soundcloudRecommend, soundcloudSearch } from "./soundcloud/search.js";
import { soundcloudFetchAudio } from "./soundcloud/stream.js";
import { youtubeFetchAudio, youtubeReset } from "./youtube/audio.js";
import { getInnertube, resizeThumbnail } from "./youtube/client.js";
import { youtubeDiagnose } from "./youtube/diagnose.js";
import { createYoutubeArtistSearch, createYoutubePlaylistSearch, createYoutubePlaylistTracks, createYoutubeSearch, youtubeArtistTracks, youtubeFetchDisplay, youtubeOpenArtistUrl, youtubeOpenPlaylistUrl, youtubeOpenUrl, youtubeRecommend, youtubeRelatedArtists, youtubeSearch, youtubeThumbnail, youtubeUpgradeThumbnail } from "./youtube/search.js";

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
//   artistTracks(artist)   the artist's most popular tracks, best first (what the play button of an artist plays)
//   recommend(track)       the tracks the service itself would play next, best first (see queueRecommendation)
//   relatedArtists(artist) artists similar to this one, best first (mixed into the "All" search page)
//   fetchDisplay(id)       title, artist, album and cover of an ID, for when no stored track data is left
//   fallbackThumbnail(id)  { url, letterbox } cover derived from the ID alone
//   resizeThumbnail(url, size) / upgradeThumbnail(url)   a cover URL at another size, or null if not this service's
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
		artistTracks: youtubeArtistTracks,
		recommend: youtubeRecommend,
		relatedArtists: youtubeRelatedArtists,
		fetchAudio: youtubeFetchAudio,
		// fetchAudio reports onStart(mime) and onChunk(bytes) while downloading.
		streamable: true,
		openUrl: youtubeOpenUrl,
		openArtistUrl: youtubeOpenArtistUrl,
		fetchDisplay: youtubeFetchDisplay,
		fallbackThumbnail: (id) => ({ url: youtubeThumbnail(id), letterbox: true }),
		resizeThumbnail: (url, size) => (/=w\d+-h\d+/.test(url) ? resizeThumbnail(url, size) : null),
		upgradeThumbnail: youtubeUpgradeThumbnail,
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
		artistTracks: soundcloudArtistTracks,
		recommend: soundcloudRecommend,
		fetchAudio: soundcloudFetchAudio,
		// Reports bytes, or decoded PCM blocks for AAC (see PCM_STREAM_MIME).
		streamable: true,
		openUrl: soundcloudOpenUrl,
		openArtistUrl: soundcloudOpenArtistUrl,
		fetchDisplay: soundcloudFetchDisplay,
		resizeThumbnail: soundcloudResizeThumbnail,
		diagnose: soundcloudDiagnose,
	},
};

// Open the track on its service in the default external browser
export function openInBrowser(track) {
	const url = providers[track.provider]?.openUrl(track);
	if (!url) return;
	// Do not check the return value: the Spotify client may return null even when the browser opened,
	// and a fallback would open a second tab
	window.open(url, "_blank", "noopener,noreferrer");
}

// Open the artist's page on its service in the default external browser
export function openArtistInBrowser(artist) {
	const url = providers[artist.provider]?.openArtistUrl(artist);
	if (!url) return;
	window.open(url, "_blank", "noopener,noreferrer");
}

// Open the playlist's page on its service in the default external browser
export function openPlaylistInBrowser(playlist) {
	const url = providers[playlist.provider]?.openPlaylistUrl?.(playlist);
	if (!url) return;
	window.open(url, "_blank", "noopener,noreferrer");
}

// Starts over with the network: the connection first, then whatever each service keeps of the old one.
export function resetNetwork() {
	resetCurl();
	for (const provider of Object.values(providers)) provider.reset?.();
}
