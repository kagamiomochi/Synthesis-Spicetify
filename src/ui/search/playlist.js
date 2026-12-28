// Playlist cards and the playlist pane of the search page. An album is opened, played and queued exactly like a
// playlist (its object has isAlbum: true and a year), so the cards and the pane below serve both.

import { config } from "../../config.js";
import { ALL_PAGE_ROWS } from "../../constants.js";
import { h } from "../../dom.js";
import { isSpotify, openSpotifyPage } from "../../handoff/native.js";
import { playPlaylist, queuePlaylist } from "../../handoff/playlist.js";
import { t } from "../../i18n/index.js";
import { ICONS } from "../../icons.js";
import { imageCache, loadImage } from "../../images.js";
import { curlFetch } from "../../net/curl.js";
import { createTracksOf, openPlaylistInBrowser, providers } from "../../providers/index.js";
import { serviceOf, withService } from "./every.js";
import { renderSearch } from "./page.js";
import { canPlayItem, onArtistEnter, rowEnd, typeBadge } from "./rows.js";
import { newPane, paneOf, search, shownService } from "./state.js";
import { logError, logWarn } from "../../log.js";

// The play button of a playlist card. The card opens the playlist, so a press must not reach it.
function playlistPlayButton(playlist, className) {
	return h("button", {
		class: className,
		title: t("play"),
		"aria-label": t("play"),
		html: ICONS.play,
		onClick: (event) => {
			event.stopPropagation();
			playPlaylist(playlist);
		}
	});
}

// The kind of a playlist or an album as the user reads it.
const kindLabel = (playlist) => t(playlist.isAlbum ? "albumLabel" : "playlistLabel");

// The line under the name on a card: like Spotify's, an album says its year and artist, a playlist who made it.
const cardSub = (playlist) =>
	playlist.isAlbum
		? [playlist.year, playlist.author].filter(Boolean).join(" \u00b7 ") || kindLabel(playlist)
		: playlist.author
			? t("playlistBy", playlist.author)
			: [t("kindPlaylists"), playlist.count].filter(Boolean).join(" \u00b7 ");

// A card of the Playlists and Albums pages, like the artist card: the card opens the tracks, and the green play
// button that appears over the cover on hover plays all of it.
export function playlistCard(playlist) {
	const img = h("img", { class: "ss-acard-cover", alt: "", loading: "lazy" });
	loadImage(img, playlist.thumbnail);
	const open = () => openPlaylist(playlist);
	return h(
		"div",
		{
			class: "ss-acard",
			role: "link",
			tabindex: "0",
			title: [playlist.name, playlist.count].filter(Boolean).join(" \u00b7 "),
			onClick: open,
			onKeydown: onArtistEnter(open)
		},
		h("div", { class: "ss-acard-art" }, img, canPlayItem(playlist) && playlistPlayButton(playlist, "ss-acard-play")),
		h("div", { class: "ss-acard-title" }, playlist.name),
		h("div", { class: "ss-acard-sub ss-acard-by" }, withService(playlist, cardSub(playlist)))
	);
}

// What a playlist says about itself under its name: the kind, who made it, the year (albums), how many tracks it has.
const playlistDetail = (playlist) => [kindLabel(playlist), playlist.author, playlist.year, playlist.count].filter(Boolean).join(" \u00b7 ");

// A playlist among the rows of the "All" page, like an artist's row: the cover (with the play button of the
// whole playlist), the name with who made it (an album: its artist), and the kind. The row opens the playlist's tracks.
export function playlistRow(playlist) {
	const img = h("img", { class: "ss-cover", alt: "", loading: "lazy" });
	loadImage(img, playlist.thumbnail);
	const open = () => openPlaylist(playlist);
	return h(
		"div",
		{ class: "ss-row ss-playlist-row", role: "link", tabindex: "0", title: [playlist.name, playlist.count].filter(Boolean).join(" \u00b7 "), onClick: open, onKeydown: onArtistEnter(open) },
		h("div", { class: "ss-cover-wrap" }, img, canPlayItem(playlist) && playlistPlayButton(playlist, "ss-cover-play")),
		h("div", { class: "ss-meta" }, h("div", { class: "ss-title" }, playlist.name), h("div", { class: "ss-sub" }, withService(playlist, playlist.author || (playlist.isAlbum ? playlist.year : playlist.count)))),
		typeBadge(kindLabel(playlist)),
		rowEnd()
	);
}

// Top result card for a playlist.
export function topPlaylistRow(playlist) {
	const img = h("img", { class: "ss-top-cover", alt: "", loading: "lazy" });
	loadImage(img, playlist.thumbnail);
	const open = () => openPlaylist(playlist);
	return h(
		"div",
		{ class: "ss-top ss-top-playlist", role: "link", tabindex: "0", onClick: open, onKeydown: onArtistEnter(open) },
		img,
		h("div", { class: "ss-meta" }, h("div", { class: "ss-top-title" }, playlist.name), h("div", { class: "ss-top-sub" }, withService(playlist, playlistDetail(playlist)))),
		canPlayItem(playlist) && playlistPlayButton(playlist, "ss-top-play")
	);
}

const tintCache = new Map(); // cover URL -> [r, g, b], or null when it could not be read

// The average colour of a cover, for the tinted top of a playlist page. The cover is read through a same-origin
// blob URL (the one loadImage makes, or one made here), because a canvas that has drawn a cross-origin picture
// cannot be read back. A cover that cannot be read just leaves the top grey.
async function coverTint(url) {
	if (!url) return null;
	if (tintCache.has(url)) return tintCache.get(url);
	let tint = null;
	try {
		let source = imageCache.get(url);
		if (!source) {
			source = URL.createObjectURL(await (await curlFetch(url)).blob());
			imageCache.set(url, source);
		}
		const img = new Image();
		img.src = source;
		await img.decode();
		const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
		ctx.drawImage(img, 0, 0, 1, 1); // scaling down to one pixel averages the whole picture
		tint = Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
	} catch (error) {
		logWarn("could not read the cover colour", error);
	}
	tintCache.set(url, tint);
	return tint;
}

// Spotify fades the top of a page from the cover's colour (darkened, so that white text stays readable) into the page.
function applyTint(el, tint) {
	const [r, g, b] = tint ?? [83, 83, 83];
	el.style.setProperty("--ss-tint", `rgb(${[r, g, b].map((v) => Math.round(v * 0.7))})`);
	el.style.setProperty("--ss-tint-dark", `rgb(${[r, g, b].map((v) => Math.round(v * 0.2 + 18 * 0.8))})`);
}

// Spotify shrinks a long title so that it fits.
const playlistTitleSize = (name) => {
	const length = [...name].length;
	return length <= 14 ? 96 : length <= 24 ? 72 : length <= 40 ? 48 : 32;
};

// The top of an opened playlist, laid out like Spotify's own playlist page: a back button, the cover, the kind,
// the name and who made it on a tinted background, then the bar with the round play button and the other actions.
export function playlistHeader(playlist) {
	const img = h("img", { class: "ss-pl-cover", alt: "", loading: "lazy" });
	loadImage(img, playlist.thumbnail);
	const canPlay = config.playbackEnabled;
	const yearAndCount = [playlist.year, playlist.count].filter(Boolean).join(" \u00b7 ");
	const button = (className, label, icon, onClick) => h("button", { class: className, title: label, "aria-label": label, html: icon, onClick });
	const top = h(
		"div",
		{ class: "ss-pl-top" },
		button("ss-pl-back", t("playlistBack"), ICONS.back, closePlaylist),
		h(
			"div",
			{ class: "ss-pl-hero" },
			img,
			h(
				"div",
				{ class: "ss-pl-info" },
				h("div", { class: "ss-pl-kind" }, kindLabel(playlist)),
				h("div", { class: "ss-pl-title", role: "heading", "aria-level": "1", style: `font-size: ${playlistTitleSize(playlist.name)}px` }, playlist.name),
				h("div", { class: "ss-pl-meta" }, playlist.author && h("strong", {}, playlist.author), playlist.author && yearAndCount && " \u00b7 ", yearAndCount)
			)
		),
		h(
			"div",
			{ class: "ss-pl-bar" },
			canPlay && button("ss-pl-play", t("play"), ICONS.play, () => playPlaylist(playlist)),
			canPlay && button("ss-pl-icon", t("playlistQueueAll"), ICONS.playNext, () => queuePlaylist(playlist)),
			button("ss-pl-icon", t("openBrowser"), ICONS.external, () => openPlaylistInBrowser(playlist))
		)
	);
	applyTint(top, tintCache.get(playlist.thumbnail) ?? null);
	// The page is drawn again on every change, so the colour is read once per cover and then taken from tintCache.
	if (playlist.thumbnail && !tintCache.has(playlist.thumbnail)) {
		coverTint(playlist.thumbnail).then((tint) => tint && top.isConnected && applyTint(top, tint));
	}
	return top;
}

// The pane whose paged rows the body shows: the opened playlist's, or the one of the selected page. The "All"
// page scrolls on through the songs, so it is the songs pane.
export function activePane() {
	if (search.playlist) return paneOf(search.playlist.provider, `pl:${search.playlist.id}`);
	return paneOf(shownService(), search.kind === "all" ? "songs" : search.kind);
}

export function openPlaylist(playlist) {
	if (isSpotify(playlist)) {
		openSpotifyPage(playlist.uri);
		return;
	}
	search.playlist = playlist;
	const pane = paneOf(playlist.provider, `pl:${playlist.id}`);
	if (pane.status === "idle" || pane.status === "error") loadPlaylistPane(playlist);
	else renderSearch();
	// The tracks can be shorter than the cards were: bring the top back into view.
	search.section?.scrollIntoView({ block: "nearest" });
}

export function closePlaylist() {
	search.playlist = null;
	renderSearch();
}

// Loads the first rows of the opened playlist. Later rows come from the pane's session while scrolling (loadMore).
export async function loadPlaylistPane(playlist) {
	const { token } = search;
	const pane = paneOf(playlist.provider, `pl:${playlist.id}`);
	Object.assign(pane, newPane(), { status: "loading" });
	renderSearch();
	try {
		const session = createTracksOf(playlist);
		if (!session) throw new Error(t("playlistUnsupported", providers[playlist.provider].label));
		const results = await session.take(Math.max(config.resultLimit, ALL_PAGE_ROWS));
		if (token !== search.token) return;
		pane.session = session;
		pane.results = results;
		pane.hasMore = session.hasMore;
		pane.status = "done";
	} catch (error) {
		if (token !== search.token) return;
		logError("loading the playlist failed", error);
		pane.error = error?.message || String(error);
		pane.status = "error";
	}
	if (search.playlist === playlist) renderSearch();
}

export function createPlaylistSearchOf(id, query) {
	if (!serviceOf(id).createPlaylistSearch) throw new Error(t("playlistUnsupported", serviceOf(id).label));
	return serviceOf(id).createPlaylistSearch(query);
}