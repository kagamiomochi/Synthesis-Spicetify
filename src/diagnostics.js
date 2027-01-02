// The connection test of the settings.

import { loadCurl } from "./net/curl.js";
import { providers } from "./providers/index.js";
import { checkSpotify } from "./spotify-check.js";

export async function runDiagnostics(log) {
	const step = async (label, fn) => {
		log(`[..] ${label}`);
		try {
			const detail = await fn();
			log(`[OK] ${label}${detail ? ` (${detail})` : ""}`);
			return true;
		} catch (error) {
			log(`[NG] ${label}: ${error?.message || error}`);
			return false;
		}
	};

	// First, because it needs no network and the test stops below when no Wisp is reachable.
	log("--- Spotify ---");
	try {
		checkSpotify(log);
	} catch (error) {
		log(`[NG] Spotify check: ${error?.message || error}`);
	}
	log("--- Network ---");

	let libcurl = null;
	if (!(await step("libcurl.js (WASM)", async () => {
		libcurl = await loadCurl();
		return `wisp: ${libcurl.activeWisp}`;
	}))) {
		log("Hint: the WASM may be blocked by Spotify's CSP, or no Wisp server is reachable.");
		return;
	}

	const checked = Object.values(providers).filter((provider) => provider.diagnose);
	for (const provider of checked) {
		if (checked.length > 1) log(`--- ${provider.label} ---`);
		await provider.diagnose(log, step);
	}
}