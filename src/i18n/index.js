// Display language detection and the t() lookup (ja / en).

import { ja } from "./ja.js";
import { en } from "./en.js";

// The language sent to the services, so that search results, labels and messages come back in the language
// the user reads (not just this extension's own strings). `lang` stays ja/en because only those are translated.
export const requestLanguage = detectLanguage();
export const acceptLanguage = requestLanguage === "en" ? "en-US,en;q=0.5" : `${requestLanguage},en;q=0.5`;
export const lang = requestLanguage === "ja" ? "ja" : "en";

export const t = (key, ...args) => {
	const value = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
	return typeof value === "function" ? value(...args) : value;
};

// The user's language as an InnerTube "hl" value. Spicetify reports the Spotify display language and
// navigator.language is the fallback. Only the language subtag is passed ("ja-JP" -> "ja") because InnerTube
// rejects some full tags; Chinese is the exception, since it is identified by its region.
function detectLanguage() {
	const tag = String(Spicetify.Locale?.getLocale?.() || navigator.language || "en");
	try {
		const locale = new Intl.Locale(tag);
		const language = locale.language;
		if (!language) return "en";
		if (language === "zh") {
			const region = locale.region ?? locale.maximize().region;
			return region === "TW" || region === "HK" ? `zh-${region}` : "zh-CN";
		}
		return language;
	} catch {
		// Malformed locale tag: fall through to the default.
		return "en";
	}
}

// "gl" must be a two-letter ISO 3166-1 region. navigator.language may be "ja" (no region),
// "en-001" / "es-419" (numeric UN M.49 area) or "zh-Hans-CN" (script subtag), and passing those
// through as-is makes InnerTube answer HTTP 400 INVALID_ARGUMENT.
export function detectRegion() {
	try {
		const locale = new Intl.Locale(navigator.language || "en-US");
		// "ja" has no region: use the likely one ("JP") rather than falling back to "US".
		const region = locale.region ?? locale.maximize().region;
		if (region && /^[A-Z]{2}$/.test(region)) return region;
	} catch {
		// Malformed locale tag: fall through to the default.
	}
	return "US";
}
const STRINGS = { ja, en };
