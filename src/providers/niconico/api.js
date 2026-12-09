// Niconico: nvapi access the way the web player does it, and the mapping to tracks, artists and playlists.

import { acceptLanguage, lang, t } from "../../i18n/index.js";
import { curlFetch } from "../../net/curl.js";
import { debug } from "../../util.js";

// There is no official API for this. Search and playback talk to the same unofficial endpoints that nicovideo.jp
// itself uses (nvapi.nicovideo.jp, and /api/watch/v3_guest for the stream), as a guest, with the headers of the web
// player; yt-dlp's niconico extractor (yt_dlp/extractor/niconico.py) does the same, so compare with it when this
// breaks. This may violate Niconico's Terms of Service.

export const NICONICO_ORIGIN = "https://www.nicovideo.jp";
export const NICONICO_API = "https://nvapi.nicovideo.jp";
export const NICONICO_ID = /^(?:sm|nm|so)\d{1,12}$/;
const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
export const NICONICO_HEADERS = {
	accept: "application/json;charset=utf-8",
	"accept-language": acceptLanguage,
	"user-agent": USER_AGENT,
	"x-frontend-id": "6",
	"x-frontend-version": "0",
	"x-niconico-language": "ja-jp",
	referer: `${NICONICO_ORIGIN}/`,
};

export const niconicoShortUrl = (url) => {
	try {
		const parsed = new URL(url);
		return parsed.origin + parsed.pathname;
	} catch {
		return String(url);
	}
};

// GET (or POST with a JSON body) one JSON document. Resolves with { data, res }: `data` is the "data" member of the
// answer. A refusal is thrown with status, errorCode (meta.errorCode) and reasonCode (data.reasonCode, e.g. PPV_VIDEO).
export async function niconicoJson(url, { query = {}, method = "GET", body, headers = {}, signal } = {}) {
	const target = new URL(url);
	for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== "") target.searchParams.set(key, value);
	const began = performance.now();
	const res = await curlFetch(target.href, {
		method,
		headers: { ...NICONICO_HEADERS, ...(body === undefined ? {} : { "content-type": "application/json" }), ...headers },
		body: body === undefined ? undefined : JSON.stringify(body),
		signal,
	});
	debug("niconico", `${method} ${niconicoShortUrl(target.href)} -> HTTP ${res.status} (${Math.round(performance.now() - began)} ms)`);
	const text = await res.text().catch(() => "");
	let json = null;
	try {
		json = text ? JSON.parse(text) : null;
	} catch {
		// not JSON: the start of the body is logged below when the call was refused
	}
	if (!res.ok) {
		debug("niconico", `refused: ${text.slice(0, 300)}`);
		const error = new Error(`Niconico returned HTTP ${res.status}${json?.meta?.errorCode ? ` (${json.meta.errorCode})` : ""}`);
		error.status = res.status;
		error.errorCode = json?.meta?.errorCode || "";
		error.reasonCode = json?.data?.reasonCode || "";
		throw error;
	}
	return { data: json?.data, res };
}

// The value of a cookie that a response sets (libcurl.js has no cookie storage; domand_bid is passed on by hand).
export function niconicoCookie(res, name) {
	const values = (res.raw_headers || []).filter(([key]) => String(key).toLowerCase() === "set-cookie").map(([, value]) => String(value));
	if (!values.length) {
		const joined = res.headers?.get?.("set-cookie");
		if (joined) values.push(...joined.split(/,\s*(?=[^\s;,=]+=)/));
	}
	for (const value of values) {
		const pair = value.split(";")[0];
		const eq = pair.indexOf("=");
		if (eq > 0 && pair.slice(0, eq).trim() === name) return pair.slice(eq + 1).trim();
	}
	return "";
}

// ---- Tracks, artists and playlists ----

// An EssentialVideo (search result, mylist item...) as a track of this extension, or null for what cannot be played.
export function niconicoToTrack(item) {
	if (!item || !item.title || !NICONICO_ID.test(String(item.id))) return null;
	if (item.isPaymentRequired || item.contentType === "short") return null;
	const thumbnail = item.thumbnail || {};
	return {
		provider: "niconico",
		id: String(item.id),
		title: String(item.title),
		artists: [item.owner?.name].filter(Boolean),
		album: "",
		durationMs: (Number(item.duration) || 0) * 1000,
		thumbnail: thumbnail.nHdUrl || thumbnail.largeUrl || thumbnail.middleUrl || thumbnail.url || "",
		url: `${NICONICO_ORIGIN}/watch/${item.id}`,
	};
}

// A user of /v1/search/user as an artist.
export function niconicoToArtist(item) {
	if (!item?.id || !item.nickname) return null;
	return {
		provider: "niconico",
		id: String(item.id),
		name: String(item.nickname),
		detail: item.followerCount ? t("followers", new Intl.NumberFormat(lang, { notation: "compact" }).format(item.followerCount)) : "",
		thumbnail: item.icons?.large || item.icons?.small || "",
		url: `${NICONICO_ORIGIN}/user/${item.id}`,
	};
}

// A mylist or a series of /v1/search/list as a playlist. Its ID is "<type>:<number>".
export function niconicoToPlaylist(item) {
	if (!item?.id || !item.title || (item.type !== "mylist" && item.type !== "series")) return null;
	const count = item.videoCount ? t("playlistTracks", item.videoCount) : "";
	const author = item.owner?.name || "";
	return {
		provider: "niconico",
		id: `${item.type}:${item.id}`,
		name: String(item.title),
		detail: [author, count].filter(Boolean).join(" \u00b7 "),
		author,
		count,
		thumbnail: item.thumbnailUrl || item.owner?.iconUrl || "",
		url: `${NICONICO_ORIGIN}/${item.type}/${item.id}`,
	};
}
