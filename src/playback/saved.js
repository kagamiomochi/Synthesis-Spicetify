// Tracks saved to playlists, the last played track and the display info of placeholders (localStorage).

import { runtime } from "./state.js";
import { DEFAULT_PROVIDER, providers } from "../providers/index.js";

const SAVED_KEY = "synthesis-spicetify:saved";

function loadSaved() {
	try {
		const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || "{}");
		// Tracks saved before there was more than one service carry no provider: they are YouTube tracks.
		for (const track of Object.values(saved)) if (track && !track.provider) track.provider = DEFAULT_PROVIDER;
		return saved;
	} catch {
		return {};
	}
}

export const savedTracks = loadSaved(); // spotify:local: URI -> track (saved to a playlist, kept in localStorage)
export const placeholderTracks = new Map(); // spotify:local: URI -> track (made for playing or queueing, memory only)

export function rememberSaved(uri, track) {
	savedTracks[uri] = track;
	runtime.savedTitleIndex = null;
	try {
		localStorage.setItem(SAVED_KEY, JSON.stringify(savedTracks));
	} catch (error) {
		console.warn("[Synthesis Spicetify] failed to store saved tracks", error);
	}
}

// ---- The track that was playing last, so that it can be brought back when Spotify is opened again ----
// Spotify does not restore a local file (our placeholder) by itself, so the track, its placeholder URI and the
// position are kept in localStorage. A regular Spotify track that is played later removes the record again,
// because Spotify restores that one on its own.
const LAST_KEY = "synthesis-spicetify:last";

export function loadLastPlayed() {
	try {
		const last = JSON.parse(localStorage.getItem(LAST_KEY) || "null");
		if (!last?.track?.provider || !last.track.id || typeof last.uri !== "string") return null;
		return last;
	} catch {
		return null;
	}
}

export function saveLastPlayed(track, uri, seconds) {
	try {
		localStorage.setItem(LAST_KEY, JSON.stringify({ track: snapshotTrack(track), uri, position: Math.max(0, Math.floor(seconds || 0)), savedAt: Date.now() }));
	} catch (error) {
		console.warn("[Synthesis Spicetify] failed to store the last track", error);
	}
}

export function clearLastPlayed() {
	try {
		localStorage.removeItem(LAST_KEY);
	} catch {
		// Nothing to do: the record is only a convenience.
	}
}

export const displayInfo = new Map(); // placeholder title tag (see placeholderTitle) -> { title, artist, album, thumbnail, letterbox }

// What Spotify's rows show for a track's placeholder. Without a stored cover, the service's own thumbnail for
// the ID is used (YouTube's has black bars above and below the picture, hence "letterbox").
export function displayInfoOf(track) {
	const fallback = track.thumbnail ? null : providers[track.provider]?.fallbackThumbnail?.(track.id);
	return {
		title: track.title,
		artist: (track.artists || []).join(", "),
		album: track.album || "",
		thumbnail: track.thumbnail || fallback?.url || "",
		letterbox: Boolean(fallback?.letterbox),
	};
}

// The part of a track that is kept for its placeholder (in memory, or in localStorage once it is saved to a playlist).
export function snapshotTrack(track) {
	return {
		provider: track.provider,
		id: track.id,
		title: track.title,
		artists: track.artists,
		album: track.album,
		durationMs: track.durationMs,
		thumbnail: track.thumbnail,
		url: track.url, // for the services whose track page cannot be derived from the ID alone
	};
}