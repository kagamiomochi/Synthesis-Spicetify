// Internet Archive: what the registry knows about the service (see providers/index.js).

import { archiveResetCache } from "./api.js";
import { archiveDiagnose } from "./diagnose.js";
import { archiveArtistTracks, archiveFetchDisplay, archiveOpenAlbumUrl, archiveOpenArtistUrl, archiveOpenUrl, archiveRecommend, archiveSearch, createArchiveAlbumSearch, createArchiveAlbumTracks, createArchiveArtistSearch, createArchiveSearch } from "./search.js";
import { archiveFetchAudio } from "./stream.js";

export const archive = {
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
};
