// SoundCloud: api-v2 access with the public client_id, and the mapping to tracks, artists and playlists.

import { acceptLanguage, lang, t } from "../../i18n/index.js";
import { curlFetch } from "../../net/curl.js";
import { debug } from "../../util.js";

// SoundCloud's official API needs an Artist Pro account for its credentials, cannot keep a secret in an
// extension, and its terms forbid mixing SoundCloud with other services. So this talks to
// api-v2.soundcloud.com the way soundcloud.com itself (and yt-dlp) does: the client_id is read from the site's
// own JS and cached, and read again when SoundCloud rejects it (HTTP 401 / 403). This may violate SoundCloud's
// Terms of Service. If it breaks, compare with yt_dlp/extractor/soundcloud.py in yt-dlp.

const SOUNDCLOUD_WEB = "https://soundcloud.com/";
export const SOUNDCLOUD_API = "https://api-v2.soundcloud.com";
const SOUNDCLOUD_CLIENT_ID_KEY = "synthesis-spicetify:soundcloud-client-id";
export const SOUNDCLOUD_HEADERS = {
	accept: "application/json, text/javascript, */*; q=0.01",
	"accept-language": acceptLanguage,
	origin: "https://soundcloud.com",
	referer: "https://soundcloud.com/",
	"user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/84.0.4147.105 Safari/537.36",
};
let soundcloudClientIdPromise = null;

// Logging helpers: the client_id is public but still only shown shortened, and signed URLs lose their query.
const soundcloudMask = (id) => `${String(id).slice(0, 4)}...`;
export const soundcloudShortUrl = (url) => {
	try {
		const parsed = new URL(url);
		return parsed.origin + parsed.pathname;
	} catch {
		return String(url);
	}
};
export const soundcloudHead = (bytes) => Array.from(bytes.subarray(0, 12), (b) => b.toString(16).padStart(2, "0")).join(" ");

function storedSoundcloudClientId() {
	try {
		return localStorage.getItem(SOUNDCLOUD_CLIENT_ID_KEY) || "";
	} catch {
		return "";
	}
}

// The web client keeps its client_id in one of the scripts of the main page: client_id:"<32 characters>".
async function extractSoundcloudClientId() {
	debug("soundcloud", "client_id: reading soundcloud.com");
	const page = await curlFetch(SOUNDCLOUD_WEB, { headers: { ...SOUNDCLOUD_HEADERS, accept: "text/html" } });
	if (!page.ok) throw new Error(`soundcloud.com returned HTTP ${page.status}`);
	const html = await page.text();
	// Only SoundCloud's own scripts are read, newest bundle first (the same order yt-dlp uses).
	const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)]
		.map((match) => new URL(match[1], SOUNDCLOUD_WEB))
		.filter((url) => url.hostname.endsWith("sndcdn.com"))
		.reverse();
	debug("soundcloud", `client_id: ${scripts.length} SoundCloud scripts to search`);
	for (const url of scripts) {
		try {
			const res = await curlFetch(url.href, { headers: { ...SOUNDCLOUD_HEADERS, accept: "*/*" } });
			if (!res.ok) {
				debug("soundcloud", `client_id: ${url.pathname} returned HTTP ${res.status}`);
				continue;
			}
			const found = /client_id\s*:\s*"([0-9a-zA-Z]{32})"/.exec(await res.text());
			if (found) {
				debug("soundcloud", `client_id: found ${soundcloudMask(found[1])} in ${url.pathname}`);
				return found[1];
			}
		} catch (error) {
			debug("soundcloud", `client_id: ${url.pathname} failed:`, error?.message || error);
		}
	}
	throw new Error("could not find a SoundCloud client_id");
}

// `rejected` is a client_id SoundCloud just refused: the cached one is then replaced (unless a concurrent call
// has already replaced it).
function soundcloudClientId(rejected = "") {
	if (!soundcloudClientIdPromise || rejected) {
		const previous = soundcloudClientIdPromise;
		const promise = (async () => {
			if (rejected && previous) {
				const current = await previous.catch(() => "");
				if (current && current !== rejected) return current;
			}
			if (!rejected) {
				const stored = storedSoundcloudClientId();
				if (stored) {
					debug("soundcloud", `client_id: using the stored ${soundcloudMask(stored)}`);
					return stored;
				}
			} else {
				debug("soundcloud", `client_id: ${soundcloudMask(rejected)} was rejected, getting a new one`);
			}
			const id = await extractSoundcloudClientId();
			try {
				localStorage.setItem(SOUNDCLOUD_CLIENT_ID_KEY, id);
			} catch {
				// keep it in memory only
			}
			return id;
		})();
		soundcloudClientIdPromise = promise;
		promise.catch(() => {
			if (soundcloudClientIdPromise === promise) soundcloudClientIdPromise = null;
		});
	}
	return soundcloudClientIdPromise;
}

// GET a JSON document of api-v2 (also used for the media URLs it hands out), with the client_id attached.
export async function soundcloudCall(url, query = {}, signal) {
	let rejected = "";
	for (let attempt = 0; ; attempt++) {
		const clientId = await soundcloudClientId(rejected);
		const target = new URL(url);
		for (const [key, value] of Object.entries(query)) target.searchParams.set(key, value);
		target.searchParams.set("client_id", clientId);
		const began = performance.now();
		const res = await curlFetch(target.href, { method: "GET", headers: SOUNDCLOUD_HEADERS, signal });
		debug("soundcloud", `GET ${soundcloudShortUrl(target.href)} -> HTTP ${res.status} (${Math.round(performance.now() - began)} ms)`);
		if ((res.status === 401 || res.status === 403) && attempt === 0) {
			rejected = clientId;
			continue;
		}
		if (!res.ok) {
			const error = new Error(`SoundCloud returned HTTP ${res.status}`);
			error.status = res.status;
			throw error;
		}
		return res.json();
	}
}

// ---- Tracks and covers ----
const SOUNDCLOUD_COVER_RE = /^(https:\/\/i\d*\.sndcdn\.com\/.+-)(?:mini|tiny|small|badge|t67x67|large|t300x300|crop|t500x500|t1080x1080|original)(\.(?:jpg|jpeg|png))(\?.*)?$/;

// Covers come in fixed sizes that are named in the file name (-large.jpg is 100 px, -t500x500.jpg is 500 px,
// -t1080x1080.jpg is 1080 px; the last one is not generated for every cover, so callers must be ready for an HTTP error).
export function soundcloudResizeThumbnail(url, size) {
	const match = SOUNDCLOUD_COVER_RE.exec(url);
	if (!match) return null;
	const name = size <= 67 ? "t67x67" : size <= 100 ? "large" : size <= 300 ? "t300x300" : size <= 500 ? "t500x500" : "t1080x1080";
	return `${match[1]}${name}${match[2]}`;
}

// A cover URL at the size this extension uses, or as it is when it cannot be resized.
export const soundcloudCover = (url) => (url && soundcloudResizeThumbnail(url, 500)) || url;

// An api-v2 track object as a track of this extension, or null for what cannot be played in full.
export function soundcloudToTrack(item) {
	if (!item || (item.kind && item.kind !== "track") || !item.id || !item.title) return null;
	// BLOCK: not available here. SNIP: a 30 second preview (SoundCloud Go+ content, which is not touched).
	if (item.policy === "BLOCK" || item.policy === "SNIP" || item.streamable === false) return null;
	const cover = item.artwork_url || item.user?.avatar_url || "";
	return {
		provider: "soundcloud",
		id: String(item.id),
		title: String(item.title),
		artists: [item.publisher_metadata?.artist || item.user?.username || ""].filter(Boolean),
		album: item.publisher_metadata?.album_title || "",
		durationMs: item.full_duration || item.duration || 0,
		thumbnail: soundcloudCover(cover),
		url: item.permalink_url || "",
	};
}

// An api-v2 user object as an artist of this extension, or null for what is not a user.
export function soundcloudToArtist(item) {
	if (!item || (item.kind && item.kind !== "user") || !item.id) return null;
	const name = item.username || item.full_name;
	if (!name) return null;
	const cover = item.avatar_url || "";
	return {
		provider: "soundcloud",
		id: String(item.id),
		name: String(name),
		detail: item.followers_count ? t("followers", new Intl.NumberFormat(lang, { notation: "compact" }).format(item.followers_count)) : "",
		thumbnail: soundcloudCover(cover),
		url: item.permalink_url || "",
	};
}