// Spotify's catalog as one more source of the merged search, asked through the client's own GraphQL
// API (see home/catalog.js for why not through api.spotify.com).

const imageUrl = (sources) => {
	const url = (sources?.find((source) => source.width >= 300) ?? sources?.[0])?.url || "";
	return url.replace(/^spotify:image:/, "https://i.scdn.co/image/");
};
const namesOf = (artists) => (artists?.items ?? []).map((artist) => artist?.profile?.name).filter(Boolean);
const itemOf = (data) => ({ provider: "spotify", id: data.uri.split(":").pop(), uri: data.uri });

function toTrack(data) {
	// An unplayable track must not hide the copy of another service as a duplicate.
	if (!data.name || data.playability?.playable === false) return null;
	return {
		...itemOf(data),
		title: data.name,
		artists: namesOf(data.artists),
		album: data.albumOfTrack?.name || "",
		durationMs: (data.duration ?? data.trackDuration)?.totalMilliseconds ?? 0,
		thumbnail: imageUrl(data.albumOfTrack?.coverArt?.sources),
	};
}

function toArtist(data) {
	const name = data.profile?.name;
	return name ? { ...itemOf(data), name, detail: "", thumbnail: imageUrl(data.visuals?.avatarImage?.sources) } : null;
}

function toAlbum(data) {
	if (!data.name) return null;
	const year = String(data.date?.year || "");
	return { ...itemOf(data), name: data.name, isAlbum: true, author: namesOf(data.artists).join(", "), year, count: "", thumbnail: imageUrl(data.coverArt?.sources) };
}

function toPlaylist(data) {
	if (!data.name) return null;
	const author = data.ownerV2?.data?.name || "";
	return { ...itemOf(data), name: data.name, author, detail: author, count: "", thumbnail: imageUrl(data.images?.items?.[0]?.sources) };
}

// A paged session (take(n), hasMore) over one of the client's searches. `key` is where the reply lists them.
const createSearch = (definition, key, convert) => (query) => {
	const seen = new Set();
	let offset = 0;
	let done = false;
	return {
		get hasMore() {
			return !done;
		},
		async take(count) {
			const res = await Spicetify.GraphQL.Request(Spicetify.GraphQL.Definitions[definition], {
				searchTerm: query,
				offset,
				limit: count,
				numberOfTopResults: count,
				includeAudiobooks: false,
				includeArtistHasConcertsField: false,
				includePreReleases: false,
				includeAuthors: false,
			});
			const page = res?.data?.searchV2?.[key];
			// An error does not always reject: it can come back as a body without the results.
			if (!Array.isArray(page?.items)) throw new Error(`Spotify search failed: ${res?.errors?.[0]?.message ?? "no results in response"}`);
			offset += page.items.length;
			done = !page.items.length || offset >= (page.totalCount ?? Infinity);
			const found = [];
			for (const entry of page.items) {
				// Tracks come as { item: { data } }, the other kinds as { data }.
				const data = entry?.item?.data ?? entry?.data;
				const item = data?.uri ? convert(data) : null;
				if (!item || seen.has(item.id)) continue;
				seen.add(item.id);
				found.push(item);
			}
			return found;
		},
	};
};

export const spotify = {
	label: "Spotify",
	createSearch: createSearch("searchTracks", "tracksV2", toTrack),
	createArtistSearch: createSearch("searchArtists", "artists", toArtist),
	createPlaylistSearch: createSearch("searchPlaylists", "playlists", toPlaylist),
	createAlbumSearch: createSearch("searchAlbums", "albumsV2", toAlbum),
};
