// YouTube Music: the youtubei.js session and small text / thumbnail helpers.

import { MODULE_LOAD_TIMEOUT_MS, YTJS_URL } from "../../constants.js";
import { detectRegion, requestLanguage } from "../../i18n/index.js";
import { curlFetch } from "../../net/curl.js";
import { withTimeout } from "../../util.js";
import { logWarn } from "../../log.js";

export const innertubes = { plain: null, player: null };
export function getInnertube(withPlayer = false) {
	const slot = withPlayer ? "player" : "plain";
	innertubes[slot] ??= (async () => {
		const mod = await withTimeout(import(YTJS_URL), MODULE_LOAD_TIMEOUT_MS, "youtubei.js");
		// The web build has no JS evaluator; it is required to decipher signatures and "n" params.
		mod.Platform.shim.eval = async (data) => new Function(data.output)();
		const region = detectRegion();
		const base = {
			fetch: curlFetch,
			cache: new mod.UniversalCache(false),
			// The JS player (base.js + eval) is only loaded for clients that need deciphering.
			retrieve_player: withPlayer,
			lang: requestLanguage,
			location: region,
		};
		try {
			return await mod.Innertube.create(base);
		} catch (error) {
			logWarn("Session bootstrap failed, retrying with a local session", error);
			return await mod.Innertube.create({ ...base, generate_session_locally: true });
		}
	})().catch((error) => {
		innertubes[slot] = null;
		throw error;
	});
	return innertubes[slot];
}

export function resizeThumbnail(url, size = 226) {
	if (!url) return "";
	return url.replace(/=w\d+-h\d+[^&]*$/, `=w${size}-h${size}-l90-rj`);
}

// Fold width/case differences and drop punctuation so "Ado" / "ＡＤＯ" / "ado!" compare equal.
export function normalizeText(text) {
	return String(text ?? "")
		.normalize("NFKC")
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, " ")
		.trim();
}