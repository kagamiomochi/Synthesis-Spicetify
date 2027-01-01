// Niconico: what the registry knows about the service (see providers/index.js).

import { niconicoFetchComments } from "./comments.js";
import { niconicoDiagnose } from "./diagnose.js";
import { createNiconicoArtistSearch, createNiconicoPlaylistSearch, createNiconicoPlaylistTracks, createNiconicoSearch, niconicoArtistTracks, niconicoFetchDisplay, niconicoOpenArtistUrl, niconicoOpenPlaylistUrl, niconicoOpenUrl, niconicoRecommend, niconicoSearch } from "./search.js";
import { niconicoFetchAudio } from "./stream.js";
import { niconicoOpenVideo } from "../../video/source.js";

export const niconico = {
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
};
