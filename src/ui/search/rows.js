// Result rows and cards of the search page.

import { config } from "../../config.js";
import { h } from "../../dom.js";
import { isSpotify } from "../../handoff/native.js";
import { playNow } from "../../handoff/actions.js";
import { playArtist } from "../../handoff/artist.js";
import { t } from "../../i18n/index.js";
import { ICONS } from "../../icons.js";
import { loadImage } from "../../images.js";
import { openPlaylistPicker, toggleActionMenu } from "../../placeholders/picker.js";
import { openArtistInBrowser, providers } from "../../providers/index.js";
import { formatTime } from "../../util.js";
import { withService } from "./every.js";

// Spotify's own results can always be played; the others need playback to be turned on.
export const canPlayItem = (item) => isSpotify(item) || config.playbackEnabled;
export const openLabel = (item) => t(isSpotify(item) ? "openInSpotify" : "openBrowser");

// The buttons of a result: a single "..." button that opens the action menu (see openActionMenu).
function actionButtons(track) {
	return h(
		"div",
		{ class: "ss-actions" },
		h("button", {
			class: "ss-btn",
			title: t("moreActions"),
			"aria-label": t("moreActions"),
			"aria-haspopup": "menu",
			"aria-expanded": "false",
			html: ICONS.more,
			onClick: (event) => toggleActionMenu(track, event.currentTarget)
		})
	);
}

// The small label at the right of a row of the "All" page that tells what kind of result it is (Spotify's own rows have it).
export const typeBadge = (label) => h("span", { class: "ss-badge" }, label);

// The right end of a row of the "All" page: two fixed slots ("..." and the add button) so that rows line up.
export const rowEnd = (...children) => h("div", { class: "ss-row-end" }, ...children);

// The "+" of a song row, like Spotify's add button: it saves the song to a playlist (a slot is kept when playback is off).
function addButton(track) {
	if (!canPlayItem(track)) return h("span", { class: "ss-btn-slot" });
	return h("button", {
		class: "ss-btn ss-add",
		title: t("saveToPlaylist"),
		"aria-label": t("saveToPlaylist"),
		"aria-haspopup": "menu",
		"aria-expanded": "false",
		html: ICONS.addCircle,
		onClick: (event) => openPlaylistPicker(track, event.currentTarget)
	});
}

// A song among the rows of the "All" page, like Spotify's: cover, title and artists, the kind, "..." and "+".
export function trackRow(track) {
	const img = h("img", { class: "ss-cover", alt: "", loading: "lazy" });
	loadImage(img, track.thumbnail);
	const canPlay = canPlayItem(track);
	return h(
		"div",
		{ class: "ss-row", onDblclick: canPlay ? () => playNow(track) : null },
		h(
			"div",
			{ class: "ss-cover-wrap" },
			img,
			canPlay && h("button", { class: "ss-cover-play", title: t("play"), html: ICONS.play, onClick: () => playNow(track) })
		),
		h("div", { class: "ss-meta" }, h("div", { class: "ss-title" }, track.title), h("div", { class: "ss-sub" }, withService(track, track.artists.join(", ")))),
		typeBadge(t("songLabel")),
		rowEnd(actionButtons(track), addButton(track))
	);
}

// A row of the Songs page, laid out like a row of Spotify's own tracklist: number (a play button on hover),
// cover, title and artist, album, then the length and the "..." button.
export function songRow(track, index) {
	const img = h("img", { class: "ss-t-cover", alt: "", loading: "lazy" });
	loadImage(img, track.thumbnail);
	const canPlay = canPlayItem(track);
	return h(
		"div",
		{ class: "ss-trow", onDblclick: canPlay ? () => playNow(track) : null },
		h(
			"div",
			{ class: "ss-t-index" },
			h("span", { class: "ss-t-num" }, String(index + 1)),
			canPlay && h("button", { class: "ss-t-play", title: t("play"), "aria-label": t("play"), html: ICONS.play, onClick: () => playNow(track) })
		),
		h("div", { class: "ss-t-main" }, img, h("div", { class: "ss-meta" }, h("div", { class: "ss-title" }, track.title), h("div", { class: "ss-sub" }, withService(track, track.artists.join(", "))))),
		h("div", { class: "ss-t-album" }, track.album),
		h("div", { class: "ss-t-end" }, h("div", { class: "ss-dur" }, formatTime(track.durationMs)), actionButtons(track))
	);
}

// The column header above the rows of the Songs page.
export function songsHeader() {
	return h(
		"div",
		{ class: "ss-thead" },
		h("div", { class: "ss-t-index" }, "#"),
		h("div", {}, t("colTitle")),
		h("div", {}, t("colAlbum")),
		h("div", { class: "ss-t-end", title: t("colDuration"), html: ICONS.clock })
	);
}

// Highlighted card for the first search result
export function topResultRow(track) {
	const img = h("img", { class: "ss-top-cover", alt: "", loading: "lazy" });
	loadImage(img, track.thumbnail);
	const canPlay = canPlayItem(track);
	return h(
		"div",
		{ class: "ss-top", onDblclick: canPlay ? () => playNow(track) : null },
		img,
		h("div", { class: "ss-meta" }, h("div", { class: "ss-top-title" }, track.title), h("div", { class: "ss-top-sub" }, withService(track, track.artists.join(", ")))),
		actionButtons(track),
		canPlay && h("button", { class: "ss-top-play", title: t("play"), html: ICONS.play, onClick: () => playNow(track) })
	);
}

// Whether an artist gets a play button: playback is on and the service can list the artist's songs.
const canPlayArtist = (artist) => isSpotify(artist) || (config.playbackEnabled && Boolean(providers[artist.provider]?.artistTracks));

// The play button of an artist. The artist's card or row opens the artist's page, so a press must not reach it.
function artistPlayButton(artist, className) {
	return h("button", {
		class: className,
		title: t("playArtist"),
		"aria-label": t("playArtist"),
		html: ICONS.play,
		onClick: (event) => {
			event.stopPropagation();
			playArtist(artist);
		}
	});
}

// Enter on the card opens the artist's page, but not when it is the Enter of the play button inside it.
export const onArtistEnter = (open) => (event) => event.target === event.currentTarget && event.key === "Enter" && open();

// Top result card for an artist. The play button plays the artist's songs, the rest of the card opens the artist's page.
export function topArtistRow(artist) {
	const img = h("img", { class: "ss-top-cover", alt: "", loading: "lazy" });
	loadImage(img, artist.thumbnail);
	const open = () => openArtistInBrowser(artist);
	return h(
		"div",
		{ class: "ss-top ss-top-artist", role: "link", tabindex: "0", title: openLabel(artist), onClick: open, onKeydown: onArtistEnter(open) },
		img,
		h("div", { class: "ss-meta" }, h("div", { class: "ss-top-title" }, artist.name), h("div", { class: "ss-top-sub" }, withService(artist, [t("kindArtists"), artist.detail].filter(Boolean).join(" \u00b7 ")))),
		canPlayArtist(artist) && artistPlayButton(artist, "ss-top-play")
	);
}

// An artist result. The play button on the cover plays the artist's songs, the rest of the row opens the artist's page on the service.
export function artistRow(artist) {
	const img = h("img", { class: "ss-cover ss-artist-cover", alt: "", loading: "lazy" });
	loadImage(img, artist.thumbnail);
	const open = () => openArtistInBrowser(artist);
	return h(
		"div",
		{
			class: "ss-row ss-artist-row",
			role: "link",
			tabindex: "0",
			title: openLabel(artist),
			onClick: open,
			onKeydown: onArtistEnter(open)
		},
		h("div", { class: "ss-cover-wrap" }, img, canPlayArtist(artist) && artistPlayButton(artist, "ss-cover-play")),
		h("div", { class: "ss-meta" }, h("div", { class: "ss-title" }, artist.name), h("div", { class: "ss-sub" }, withService(artist, artist.detail))),
		typeBadge(t("artistLabel")),
		rowEnd()
	);
}

// An artist card of the Artists page, laid out like a card of Spotify's own artist grid. The details (subscribers,
// followers...) have no place on a card, so they are in the tooltip next to the hint that it opens the service.
// The green play button appears over the cover on hover, like Spotify's, and plays the artist's songs.
export function artistCard(artist) {
	const img = h("img", { class: "ss-acard-cover", alt: "", loading: "lazy" });
	loadImage(img, artist.thumbnail);
	const open = () => openArtistInBrowser(artist);
	return h(
		"div",
		{
			class: "ss-acard",
			role: "link",
			tabindex: "0",
			title: [openLabel(artist), artist.detail].filter(Boolean).join(" \u00b7 "),
			onClick: open,
			onKeydown: onArtistEnter(open)
		},
		h("div", { class: "ss-acard-art" }, img, canPlayArtist(artist) && artistPlayButton(artist, "ss-acard-play")),
		h("div", { class: "ss-acard-title" }, artist.name),
		h("div", { class: "ss-acard-sub" }, withService(artist, t("kindArtists")))
	);
}