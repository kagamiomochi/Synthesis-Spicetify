// Offline stand-in for the network. The two libraries that src/ imports from the CDN (libcurl.js and youtubei.js)
// are replaced by fakes, so the real src/net/curl.js and everything above it runs unchanged.
// Import this file first. Needs module.registerHooks (Node 22.15+).
import { registerHooks } from "node:module";
import "./browser.mjs";
import { installLocalStorage } from "./browser.mjs";
import { LIBCURL_URL, YTJS_URL } from "../../src/constants.js";

export const storage = installLocalStorage();

export const net = {
	calls: [], // { url, method, headers, body, signal, wisp }
	handler: null, // (call) => Response
	probe: null, // (wispUrl) => Response, for the Wisp check (generate_204)
	sessions: [],
	reset() {
		this.calls.length = 0;
		this.sessions.length = 0;
		this.handler = null;
		this.probe = null;
		storage.clear();
	},
};

// A response as libcurl.js returns it: a Response that also carries raw_headers.
export function reply(body = "", { status = 200, headers = {}, cookies = [] } = {}) {
	const isRaw = body === null || typeof body === "string" || body instanceof Uint8Array;
	const res = new Response(status === 204 ? null : isRaw ? body : JSON.stringify(body), { status, headers });
	res.raw_headers = [...Object.entries(headers), ...cookies.map((cookie) => ["Set-Cookie", cookie])];
	return res;
}

globalThis.__fakeLibcurl = {
	websocket_url: "",
	wisp: { wisp_connections: {} },
	load_wasm() {},
	set_websocket(url) {
		this.websocket_url = url;
	},
	HTTPSession: class {
		constructor() {
			this.closed = false;
			net.sessions.push(this);
		}
		async fetch(url, init = {}) {
			const wisp = globalThis.__fakeLibcurl.websocket_url;
			if (url === "https://www.gstatic.com/generate_204") return net.probe ? net.probe(wisp) : reply(null, { status: 204 });
			const call = { url, method: init.method ?? "GET", headers: new Headers(init.headers), body: init.body, signal: init.signal, wisp };
			net.calls.push(call);
			if (!net.handler) throw new Error(`unexpected request: ${url}`);
			return net.handler(call);
		}
		close() {
			this.closed = true;
		}
	},
};

export const youtube = { client: null, created: [] };
globalThis.__fakeYoutube = youtube;

const moduleUrl = (source) => `data:text/javascript,${encodeURIComponent(source)}`;
const FAKES = {
	[LIBCURL_URL]: moduleUrl("export const libcurl = globalThis.__fakeLibcurl;"),
	[YTJS_URL]: moduleUrl(`
		export const Platform = { shim: {} };
		export class UniversalCache {}
		export const Innertube = {
			create: async (options) => {
				globalThis.__fakeYoutube.created.push(options);
				return globalThis.__fakeYoutube.client;
			},
		};
	`),
};

registerHooks({
	resolve(specifier, context, nextResolve) {
		return FAKES[specifier] ? { url: FAKES[specifier], shortCircuit: true } : nextResolve(specifier, context);
	},
});
