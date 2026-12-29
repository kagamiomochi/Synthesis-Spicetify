// The "All services" tab: a virtual service that searches every provider at once. It is kept out of the
// provider registry, because it only searches. Every result still carries the provider it came from.

import { t } from "../../i18n/index.js";
import { providers } from "../../providers/index.js";
import { mergeSessions } from "./merge.js";
import { spotify } from "./spotify.js";
import { shownService } from "./state.js";

export const EVERY = "every";

// The merged session of one kind of search, over the services that can do it.
const searchAll = (method, options) => (query) =>
	mergeSessions(
		[spotify, ...Object.values(providers)] // Spotify first: it wins a duplicate
			.filter((provider) => provider[method] && !provider.ownTabOnly)
			.map((provider) => provider[method](query)),
		options?.(query)
	);

const every = {
	get label() {
		return t("tabEvery");
	},
	createSearch: searchAll("createSearch", (query) => ({ dedupe: true, query })),
	createArtistSearch: searchAll("createArtistSearch"),
	createPlaylistSearch: searchAll("createPlaylistSearch"),
	createAlbumSearch: searchAll("createAlbumSearch"),
	relatedArtists: (artist) => providers[artist.provider]?.relatedArtists?.(artist)
};

// The service behind a search tab.
export const serviceOf = (id) => (id === EVERY ? every : providers[id]);

// On the merged tab, the line under a result also says where it comes from.
export const withService = (item, text) => (shownService() === EVERY ? [(item.provider === "spotify" ? spotify : providers[item.provider])?.label, text].filter(Boolean).join(" \u00b7 ") : text);
