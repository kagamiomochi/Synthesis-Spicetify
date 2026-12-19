import assert from "node:assert/strict";
import { test } from "node:test";
import { importFresh, setNavigatorLanguage } from "./helpers/browser.mjs";
import { en } from "../src/i18n/en.js";
import { ja } from "../src/i18n/ja.js";

// The i18n module reads the locale while it loads, so every case imports a fresh copy under the locale it wants.
async function loadWith(locale) {
	globalThis.Spicetify = { Locale: { getLocale: () => locale } };
	return importFresh("../../src/i18n/index.js");
}

test("ja and en define the same keys", () => {
	assert.deepEqual(Object.keys(ja).sort(), Object.keys(en).sort());
});

test("every key has the same kind of value in both languages, and functions take the same arguments", () => {
	for (const key of Object.keys(en)) {
		assert.equal(typeof ja[key], typeof en[key], key);
		assert.ok(["string", "function"].includes(typeof en[key]), key);
		if (typeof en[key] === "function") assert.equal(ja[key].length, en[key].length, `${key}: number of arguments`);
		if (typeof en[key] === "string") assert.ok(en[key] && ja[key], `${key}: empty text`);
	}
});

test("every function string builds text from a sample argument", () => {
	for (const [name, table] of Object.entries({ ja, en })) {
		for (const [key, value] of Object.entries(table)) {
			if (typeof value !== "function") continue;
			// 5 reads fine as a name, a count or a percentage alike.
			const text = value(...Array.from({ length: value.length }, () => 5));
			assert.equal(typeof text, "string", `${name}.${key}`);
			assert.ok(!/undefined|NaN|\[object/.test(text), `${name}.${key}: "${text}"`);
		}
	}
});

test("t() uses the Japanese strings for a Japanese locale", async () => {
	const { t, lang } = await loadWith("ja-JP");
	assert.equal(lang, "ja");
	assert.equal(t("retry"), ja.retry);
	assert.equal(t("searching", "SoundCloud"), ja.searching("SoundCloud"));
});

test("t() uses English for every other locale, even a language that is sent to the services", async () => {
	for (const locale of ["en-US", "fr-FR", "zh-TW", "de"]) {
		const { t, lang } = await loadWith(locale);
		assert.equal(lang, "en", locale);
		assert.equal(t("retry"), en.retry, locale);
	}
});

test("t() returns the key itself for an unknown key", async () => {
	const { t } = await loadWith("en-US");
	assert.equal(t("thisKeyDoesNotExist"), "thisKeyDoesNotExist");
});

test("the request language is the language subtag, except Chinese which keeps its region", async () => {
	const cases = { "ja-JP": "ja", ja: "ja", "en-US": "en", "pt-BR": "pt", zh: "zh-CN", "zh-CN": "zh-CN", "zh-Hans-CN": "zh-CN", "zh-TW": "zh-TW", "zh-HK": "zh-HK", "zh-Hant": "zh-TW" };
	for (const [locale, expected] of Object.entries(cases)) {
		const { requestLanguage } = await loadWith(locale);
		assert.equal(requestLanguage, expected, locale);
	}
});

test("a malformed locale falls back to English", async () => {
	const { requestLanguage, lang } = await loadWith("not a locale!!");
	assert.equal(requestLanguage, "en");
	assert.equal(lang, "en");
});

test("Accept-Language lists the language first and English as the fallback", async () => {
	assert.equal((await loadWith("ja-JP")).acceptLanguage, "ja,en;q=0.5");
	assert.equal((await loadWith("en-GB")).acceptLanguage, "en-US,en;q=0.5");
	assert.equal((await loadWith("zh-TW")).acceptLanguage, "zh-TW,en;q=0.5");
});

test("the Spotify locale wins over navigator.language, which is the fallback", async () => {
	setNavigatorLanguage("fr-FR");
	assert.equal((await loadWith("ja-JP")).requestLanguage, "ja");
	globalThis.Spicetify = {};
	const fallback = await importFresh("../../src/i18n/index.js");
	assert.equal(fallback.requestLanguage, "fr");
});

test("detectRegion gives a two-letter region that InnerTube accepts", async () => {
	const { detectRegion } = await loadWith("en-US");
	const cases = { "ja-JP": "JP", "en-US": "US", "en-GB": "GB", ja: "JP", "zh-Hans-CN": "CN", "en-001": "US", "es-419": "US", "not a locale!!": "US", "": "US" };
	for (const [language, expected] of Object.entries(cases)) {
		setNavigatorLanguage(language);
		assert.equal(detectRegion(), expected, JSON.stringify(language));
	}
});
