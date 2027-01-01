// SoundCloud: what the registry knows about the service (see providers/index.js).

import { soundcloudResizeThumbnail } from "./api.js";
import { soundcloudFetchComments } from "./comments.js";
import { soundcloudDiagnose } from "./diagnose.js";
import { createSoundcloudAlbumSearch, createSoundcloudArtistSearch, createSoundcloudPlaylistSearch, createSoundcloudPlaylistTracks, createSoundcloudSearch, soundcloudArtistTracks, soundcloudFetchDisplay, soundcloudOpenArtistUrl, soundcloudOpenPlaylistUrl, soundcloudOpenUrl, soundcloudRecommend, soundcloudSearch } from "./search.js";
import { soundcloudFetchAudio } from "./stream.js";

export const soundcloud = {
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
};
