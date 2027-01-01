// YouTube Music: what the registry knows about the service (see providers/index.js).

import { youtubeOpenVideo } from "../../video/source.js";
import { youtubeFetchAudio, youtubeReset } from "./audio.js";
import { getInnertube, resizeThumbnail } from "./client.js";
import { youtubeFetchComments } from "./comments.js";
import { youtubeDiagnose } from "./diagnose.js";
import { createYoutubeAlbumSearch, createYoutubeAlbumTracks, createYoutubeArtistSearch, createYoutubePlaylistSearch, createYoutubePlaylistTracks, createYoutubeSearch, youtubeArtistTracks, youtubeFetchDisplay, youtubeOpenAlbumUrl, youtubeOpenArtistUrl, youtubeOpenPlaylistUrl, youtubeOpenUrl, youtubeRecommend, youtubeRelatedArtists, youtubeSearch, youtubeThumbnail } from "./search.js";

export const youtube = {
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
};
