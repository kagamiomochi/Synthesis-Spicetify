// ListenBrainz client: checks the user token and submits "playing now" and finished listens.
// API reference: https://listenbrainz.readthedocs.io/en/latest/users/api/core.html

import { config } from "../config.js";
import { VERSION } from "../constants.js";
import { curlFetch } from "../net/curl.js";
import { providers } from "../providers/index.js";

const API_ROOT = "https://api.listenbrainz.org/1";

// ListenBrainz allows cross-origin requests, so a plain fetch is tried first. When Spotify's page refuses it
// (CSP / CORS), the request goes through libcurl.js instead, and later requests keep using that way.
let direct = true;

async function request(path, token, init = {}) {
	const options = {
		...init,
		headers: { Authorization: `Token ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
	};
	if (direct) {
		try {
			return await fetch(`${API_ROOT}${path}`, options);
		} catch {
			// Fall through to libcurl.js. If that fails too, its error is the one that is reported.
		}
	}
	const res = await curlFetch(`${API_ROOT}${path}`, options);
	direct = false;
	return res;
}

// Resolves with { valid, userName }. Rejects when ListenBrainz cannot be reached.
export async function validateToken(token) {
	const res = await request("/validate-token", token);
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	const body = await res.json();
	return { valid: Boolean(body.valid), userName: body.user_name || "" };
}

// The ListenBrainz form of a track. additional_info only carries what is known for sure.
function trackMetadata(track) {
	const info = {
		media_player: "Spotify",
		submission_client: "Synthesis Spicetify",
		submission_client_version: VERSION,
		music_service_name: track.provider === "spotify" ? "Spotify" : providers[track.provider]?.label,
		artist_names: track.artists,
	};
	if (track.provider === "spotify") {
		const url = `https://open.spotify.com/track/${track.id}`;
		info.origin_url = url;
		info.spotify_id = url;
		info.music_service = "spotify.com";
	} else {
		try {
			const url = providers[track.provider]?.openUrl(track);
			if (url) {
				info.origin_url = url;
				info.music_service = new URL(url).hostname;
			}
		} catch {
			// A track page that cannot be derived is simply left out.
		}
	}
	if (track.durationMs > 0) info.duration_ms = Math.round(track.durationMs);
	const metadata = { artist_name: track.artists.join(", "), track_name: track.title, additional_info: info };
	if (track.album) metadata.release_name = track.album;
	return metadata;
}

// Submits one listen. listenType is "playing_now" or "single" (a finished listen; listenedAt = when it started,
// in epoch seconds). Resolves with:
//   "ok"            accepted
//   "retry"         not delivered (network error, rate limit, server error): try again later
//   "unauthorized"  the token is wrong
//   "rejected"      ListenBrainz refused this listen: sending it again is pointless
export async function submitListen(listenType, track, listenedAt) {
	const payload = { track_metadata: trackMetadata(track) };
	if (listenType === "single") payload.listened_at = listenedAt;
	try {
		const res = await request("/submit-listens", config.listenbrainzToken, {
			method: "POST",
			body: JSON.stringify({ listen_type: listenType, payload: [payload] }),
		});
		if (res.ok) return "ok";
		if (res.status === 401) return "unauthorized";
		if (res.status === 429 || res.status >= 500) return "retry";
		return "rejected";
	} catch {
		return "retry";
	}
}
