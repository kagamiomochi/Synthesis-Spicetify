// How a placeholder is identified: its artist, title and album tags.

import { DEFAULT_PROVIDER, providers } from "../providers/index.js";

// Spotify's player, queue and playlists can only hold Spotify items and local files, so every track of
// another service is represented by a silent MP3 whose tags (artist / album / title) and length give it
// a unique spotify:local: URI. The artist and title tags are the real ones, so Spotify itself (rows,
// player bar, media keys, MPRIS) shows the song. The album tag is the identity: "Synthesis <key>", where
// the key is the track ID with the service's tag in front of it (see placeholderTitle). The MP3 is
// written into a folder that Spotify uses as a Local Files source and the URI is handed to Spotify:
// played, added to its queue, or added to a playlist. When Spotify starts playing that URI the extension
// pauses Spotify and streams the real track instead.

export const PLACEHOLDER_ALBUM = "Synthesis"; // the prefix of a placeholder's album tag

const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;
const cleanTag = (value) => String(value ?? "").replace(CONTROL_CHARS, " ").trim();

// Artist and title tag of a placeholder: the real text (a placeholder never ends up with an empty tag).
export const placeholderArtist = (track) => cleanTag((track.artists || []).join(", ")) || providers[track.provider].artist;
export const placeholderName = (track) => cleanTag(track.title) || placeholderTitle(track);

// The key of a placeholder: the track ID, with the service's tag in front of it ("sc.123") unless the
// service has none. YouTube has none, so its keys are the bare video IDs they always were.
export function placeholderTitle(track) {
	const { tag } = providers[track.provider];
	return tag ? `${tag}.${track.id}` : track.id;
}

// The album tag of a placeholder: the identity the track is found again by.
export const placeholderAlbum = (track) => `${PLACEHOLDER_ALBUM} ${placeholderTitle(track)}`;

// Reads a title tag back into { provider, id }, or null when the text is not a placeholder title. A text
// without a tag belongs to the default service (a tag never fits an ID pattern, nor the other way round).
export function parsePlaceholderTitle(text) {
	const value = String(text ?? "").trim();
	if (!value || value.length > 128) return null;
	const dot = value.indexOf(".");
	const tagged = dot > 0 ? Object.values(providers).find((p) => p.tag && p.tag === value.slice(0, dot)) : null;
	const provider = tagged ?? providers[DEFAULT_PROVIDER];
	const id = tagged ? value.slice(dot + 1) : value;
	return provider.idPattern.test(id) ? { provider, id } : null;
}

// Reads an album tag ("Synthesis <key>") back into { provider, id }, or null when it is not one.
function parsePlaceholderAlbum(text) {
	const value = String(text ?? "").trim();
	if (!value.startsWith(`${PLACEHOLDER_ALBUM} `)) return null;
	return parsePlaceholderTitle(value.slice(PLACEHOLDER_ALBUM.length + 1));
}

// True for the album tag of a placeholder ("Synthesis <key>").
export const isPlaceholderAlbum = (name) => Boolean(parsePlaceholderAlbum(name));

// { provider, id } of a Spotify item (or local files index entry) that is a placeholder, or null.
export const parsePlaceholderItem = (item) => parsePlaceholderAlbum(item?.album?.name);

// The key inside an album tag ("Synthesis <key>"), or null when it is not a placeholder's.
export function keyOfAlbum(name) {
	return parsePlaceholderAlbum(name) ? String(name).trim().slice(PLACEHOLDER_ALBUM.length + 1) : null;
}

// The key of a placeholder item (from its album tag), or null when it is not a placeholder.
export const keyOfItem = (item) => keyOfAlbum(item?.album?.name);
