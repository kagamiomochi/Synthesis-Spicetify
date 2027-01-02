// Network layer: libcurl.js (a fetch replacement that is not bound by CORS) over a Wisp proxy.

import { config } from "../config.js";
import { FETCH_HEADERS_TIMEOUT_MS, FETCH_STALL_TIMEOUT_MS, LIBCURL_URL, LOCAL_WISP_RE, MODULE_LOAD_TIMEOUT_MS } from "../constants.js";
import { withTimeout } from "../util.js";
import { createWatchdog, guardResponse } from "./guard.js";

let curlEntry = null; // the load of the current network generation: { generation, promise, session, url }
let curlGeneration = 0; // bumped by resetNetwork(); a load that finds it changed is stale and drops its result
let activeWisp = "";
let lastPlayerUserAgent = null;
export const isLocalWisp = () => LOCAL_WISP_RE.test(activeWisp);
export const getActiveWisp = () => activeWisp;

// Media transfers in progress (audio jobs and video streams). Rebuilding the connection would cut them off.
let transfers = 0;
export const activeTransfers = () => transfers;
export async function trackTransfer(run) {
	transfers++;
	try {
		return await run();
	} finally {
		transfers--;
	}
}

// Minimal cookie jar for *.youtube.com (libcurl.js has no cookie storage of its own).
export const cookieJar = new Map();
const isYouTubeHost = (hostname) => hostname === "youtube.com" || hostname.endsWith(".youtube.com");

function storeCookies(res) {
	for (const [name, value] of res.raw_headers || []) {
		if (String(name).toLowerCase() !== "set-cookie") continue;
		const pair = String(value).split(";")[0];
		const eq = pair.indexOf("=");
		if (eq <= 0) continue;
		const key = pair.slice(0, eq).trim();
		const val = pair.slice(eq + 1).trim();
		if (!val || /expires=Thu, 01 Jan 1970/i.test(value)) cookieJar.delete(key);
		else cookieJar.set(key, val);
	}
}

// Playback needs a Wisp server on the user's own IP, so the local one is only tried when enabled.
// It also comes first when playback was enabled over the public Wisp: one set up later must not be ignored.
function activeWispServers() {
	if (!config.playbackEnabled) return config.wispServers;
	return [config.localWisp, ...config.wispServers.filter((url) => url !== config.localWisp)];
}

class StaleNetworkError extends Error {}

const closeQuietly = (session) => {
	try {
		session?.close();
	} catch {
		// ignore
	}
};

// libcurl.js keeps its Wisp sockets in one table keyed by the Wisp URL (always with a trailing slash).
const wispKey = (url) => (url.endsWith("/") ? url : `${url}/`);

// Closes the sockets of every Wisp except `keepUrl`, or only those of `onlyUrl`.
function closeWispConnections(libcurl, { keepUrl = null, onlyUrl = null } = {}) {
	for (const [key, connection] of Object.entries(libcurl.wisp?.wisp_connections ?? {})) {
		if (keepUrl && key === wispKey(keepUrl)) continue;
		if (onlyUrl && key !== wispKey(onlyUrl)) continue;
		try {
			connection.ws?.close();
		} catch {
			// ignore
		}
	}
}

// Returns { url, session }. Every Wisp gets its own HTTPSession: libcurl.js keeps a connection cache per
// session, so reusing the default session after switching the Wisp URL would keep sending requests to
// youtube.com over the old (public) Wisp, which YouTube answers with LOGIN_REQUIRED.
// Throws StaleNetworkError as soon as resetNetwork() has started a newer generation: libcurl.js is one shared
// module, so an outdated load must not touch its global Wisp URL or session any more.
async function pickWispServer(libcurl, generation) {
	const failures = [];
	for (const url of activeWispServers()) {
		if (generation !== curlGeneration) throw new StaleNetworkError();
		libcurl.set_websocket(url);
		const session = new libcurl.HTTPSession();
		try {
			const res = await withTimeout(session.fetch("https://www.gstatic.com/generate_204"), 10000, `Wisp ${url}`);
			if (generation !== curlGeneration) {
				closeQuietly(session);
				throw new StaleNetworkError();
			}
			if (res.status === 204 || res.ok) return { url, session };
			failures.push(`${url}: HTTP ${res.status}`);
		} catch (error) {
			if (error instanceof StaleNetworkError) throw error;
			failures.push(`${url}: ${error?.message || error}`);
		}
		closeQuietly(session);
	}
	throw new Error(`No usable Wisp server. ${failures.join(" / ")}`);
}

function startCurl() {
	const generation = curlGeneration;
	const entry = { generation, promise: null, session: null, url: "" };
	entry.promise = (async () => {
		// Without a timeout an unreachable CDN would leave this entry pending, and every later request would wait on it.
		const mod = await withTimeout(import(LIBCURL_URL), MODULE_LOAD_TIMEOUT_MS, "libcurl.js");
		const libcurl = mod.libcurl;
		// The "full" build embeds the WASM binary, so no URL is needed here.
		// load_wasm() returns undefined (not a Promise) when the WASM is already loaded, e.g. on a restart after resetCurl().
		await withTimeout(Promise.resolve(libcurl.load_wasm()), MODULE_LOAD_TIMEOUT_MS, "libcurl.js WASM");
		if (generation !== curlGeneration) throw new StaleNetworkError();
		const picked = await pickWispServer(libcurl, generation);
		if (generation !== curlGeneration) {
			closeQuietly(picked.session);
			throw new StaleNetworkError();
		}
		entry.session = picked.session;
		entry.url = picked.url;
		libcurl.activeWisp = picked.url;
		libcurl.session = picked.session;
		activeWisp = picked.url;
		libcurl.set_websocket(picked.url);
		// Sockets of an earlier Wisp (or of a probe that was cancelled) would keep going out through it.
		closeWispConnections(libcurl, { keepUrl: picked.url });
		return libcurl;
	})();
	return entry;
}

export async function loadCurl() {
	for (;;) {
		const generation = curlGeneration;
		if (!curlEntry || curlEntry.generation !== generation) curlEntry = startCurl();
		const entry = curlEntry;
		try {
			return await entry.promise;
		} catch (error) {
			if (curlEntry === entry) curlEntry = null; // a failed load is tried again by the next call
			// resetNetwork() ran while this load was working: its result was dropped, so ask again with the new settings.
			if (generation !== curlGeneration) continue;
			throw error;
		}
	}
}

// Drop-in replacement for fetch(), also handed to youtubei.js.
// Extra options (not passed on to libcurl.js): `timeout` is how long the response headers may take, and `stallTimeout`
// how long a read of the body may wait for the next bytes (both in ms, 0 = no limit; see src/net/guard.js).
export async function curlFetch(input, init = {}) {
	const libcurl = await loadCurl();
	// libcurl.js reads the Wisp URL when a socket is opened, not when a session is created, so make sure it is ours.
	if (libcurl.activeWisp && libcurl.websocket_url !== libcurl.activeWisp) libcurl.set_websocket(libcurl.activeWisp);
	const isRequest = typeof Request !== "undefined" && input instanceof Request;
	const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
	const headers = new Headers(init.headers || (isRequest ? input.headers : undefined));

	if (url.includes("/youtubei/v1/player") && headers.get("User-Agent")) {
		lastPlayerUserAgent = headers.get("User-Agent");
	}
	// googlevideo URLs are signed for a specific client, so reuse the UA of the last /player call.
	if (new URL(url).hostname.endsWith(".googlevideo.com") && !headers.get("User-Agent") && lastPlayerUserAgent) {
		headers.set("User-Agent", lastPlayerUserAgent);
	}

	// Do NOT hand the Request object to libcurl.fetch: unlike native fetch, libcurl.js lets the
	// Request's own body override init.body. youtubei.js builds the Request from the raw payload and
	// passes the processed body (with the InnerTube context) in init, so we resolve everything here.
	let body = init.body;
	if (body === undefined && isRequest && input.body) body = await input.clone().arrayBuffer();

	const youtubeHost = isYouTubeHost(new URL(url).hostname);
	if (youtubeHost && cookieJar.size && !headers.get("Cookie")) {
		headers.set("Cookie", [...cookieJar].map(([k, v]) => `${k}=${v}`).join("; "));
	}

	// Only the host goes into the label: the URL may be signed.
	const dog = createWatchdog(init.signal || (isRequest ? input.signal : undefined), `Request to ${new URL(url).hostname}`);
	dog.arm(init.timeout ?? FETCH_HEADERS_TIMEOUT_MS);
	let res;
	try {
		res = await libcurl.session.fetch(url, {
			method: init.method || (isRequest ? input.method : "GET"),
			headers,
			body,
			redirect: init.redirect || (isRequest ? input.redirect : "follow"),
			signal: dog.signal,
		});
	} catch (error) {
		dog.release();
		throw dog.fail(error);
	}
	dog.disarm();
	if (youtubeHost) storeCookies(res);
	return guardResponse(res, dog, init.stallTimeout ?? FETCH_STALL_TIMEOUT_MS);
}

// Plain WebSocket handshake against the local Wisp server. With on-demand start this also wakes it up.
export function probeLocalWisp(url, timeoutMs = 10000) {
	return new Promise((resolve) => {
		let ws = null;
		let settled = false;
		let timer = null;
		const finish = (ok) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			try {
				ws?.close();
			} catch {
				// ignore
			}
			resolve(ok);
		};
		timer = setTimeout(() => finish(false), timeoutMs);
		try {
			ws = new WebSocket(url);
			ws.addEventListener("open", () => finish(true));
			ws.addEventListener("error", () => finish(false));
			ws.addEventListener("close", () => finish(false));
		} catch {
			finish(false);
		}
	});
}

// Starts a new network generation: loads that are still running notice it and drop their result (see pickWispServer).
// The session and the Wisp socket of the old generation are closed, otherwise pooled connections keep going out through
// the previous Wisp (the public one while playback was off), and a local Wisp would never become idle.
export function resetCurl() {
	curlGeneration++;
	const old = curlEntry;
	curlEntry = null;
	activeWisp = "";
	old?.promise
		.then((libcurl) => {
			closeQuietly(old.session);
			// Not when the new settings still try this very Wisp: its socket is shared and may be in use already.
			const wanted = activeWispServers().some((url) => wispKey(url) === wispKey(old.url));
			if (!wanted) closeWispConnections(libcurl, { onlyUrl: old.url });
		})
		.catch(() => {});
}

// The User-Agent of the last player request is reused for the media download (see curlFetch).
export function forgetPlayerUserAgent() {
	lastPlayerUserAgent = null;
}
