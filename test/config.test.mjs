import assert from "node:assert/strict";
import { test } from "node:test";
import { importFresh, installLocalStorage } from "./helpers/browser.mjs";
import { CONFIG_KEY } from "../src/constants.js";

// Invalid saved settings are reported through the log helpers, which also print to the console.
for (const method of ["log", "warn", "error"]) console[method] = () => {};

// config.js reads localStorage while it loads, so every case starts from a fresh copy of the module.
async function load(stored) {
	const store = installLocalStorage(stored === undefined ? {} : { [CONFIG_KEY]: typeof stored === "string" ? stored : JSON.stringify(stored) });
	const mod = await importFresh("../../src/config.js");
	// `config` is a live binding that saveConfig / resetConfig reassign, so it is read through the module namespace.
	return { mod, store };
}

test("without saved settings the defaults are used", async () => {
	const { mod: { config } } = await load();
	assert.equal(config.playbackEnabled, false);
	assert.equal(config.equalizerEnabled, true);
	assert.equal(config.resultLimit, 20);
	assert.deepEqual(config.wispServers, ["wss://wisp.mercurywork.shop/"]);
	assert.equal(config.localWisp, "ws://localhost:6001/");
});

test("valid saved values win over the defaults", async () => {
	const { mod: { config } } = await load({ playbackEnabled: true, resultLimit: 50, wispServers: ["wss://a/", "wss://b/"], listenbrainzToken: "abc" });
	assert.equal(config.playbackEnabled, true);
	assert.equal(config.resultLimit, 50);
	assert.deepEqual(config.wispServers, ["wss://a/", "wss://b/"]);
	assert.equal(config.listenbrainzToken, "abc");
	assert.equal(config.prefetchNext, true, "settings that were not saved keep their default");
});

test("a saved value of the wrong type falls back to its default", async () => {
	const { mod: { config } } = await load({ playbackEnabled: "yes", resultLimit: "20", localWisp: 6001, prefetchNext: 1 });
	assert.equal(config.playbackEnabled, false);
	assert.equal(config.resultLimit, 20);
	assert.equal(config.localWisp, "ws://localhost:6001/");
	assert.equal(config.prefetchNext, true);
});

test("numbers must be finite and positive", async () => {
	for (const bad of [0, -5, NaN, Infinity]) {
		const { mod: { config } } = await load({ resultLimit: bad });
		assert.equal(config.resultLimit, 20, String(bad));
	}
});

test("lists must be non-empty arrays of non-empty strings", async () => {
	for (const bad of [[], [""], ["wss://a/", 3], "wss://a/", null, {}]) {
		const { mod: { config } } = await load({ wispServers: bad, clients: bad });
		assert.deepEqual(config.wispServers, ["wss://wisp.mercurywork.shop/"], JSON.stringify(bad));
		assert.deepEqual(config.clients, ["visionos", "tv_samsung"], JSON.stringify(bad));
	}
});

test("unknown keys are kept", async () => {
	const { mod: { config } } = await load({ somethingNew: { a: 1 } });
	assert.deepEqual(config.somethingNew, { a: 1 });
});

test("unusable stored text gives the defaults", async () => {
	for (const stored of ["{broken", "null", "[]", "42", '"text"']) {
		const { mod: { config } } = await load(stored);
		assert.equal(config.resultLimit, 20, stored);
		assert.equal(config.playbackEnabled, false, stored);
	}
});

test("a localStorage that throws gives the defaults", async () => {
	installLocalStorage();
	globalThis.localStorage.getItem = () => {
		throw new Error("blocked");
	};
	const { config } = await importFresh("../../src/config.js");
	assert.equal(config.resultLimit, 20);
});

test("saveConfig merges a patch, keeps the rest and persists it", async () => {
	const { mod, store } = await load({ resultLimit: 30 });
	mod.saveConfig({ playbackEnabled: true });
	assert.equal(mod.config.playbackEnabled, true);
	assert.equal(mod.config.resultLimit, 30);
	const saved = JSON.parse(store.get(CONFIG_KEY));
	assert.equal(saved.playbackEnabled, true);
	assert.equal(saved.resultLimit, 30);
});

test("saveConfig still updates the live settings when storage refuses to write", async () => {
	const { mod } = await load();
	globalThis.localStorage.setItem = () => {
		throw new Error("quota");
	};
	mod.saveConfig({ resultLimit: 7 });
	assert.equal(mod.config.resultLimit, 7);
});

test("what was saved is loaded by the next start", async () => {
	const { mod: first } = await load();
	first.saveConfig({ spicyLyrics: true, resultLimit: 40 });
	const second = await importFresh("../../src/config.js");
	assert.equal(second.config.spicyLyrics, true);
	assert.equal(second.config.resultLimit, 40);
});

test("resetConfig removes the saved settings and restores the defaults", async () => {
	const { mod, store } = await load({ resultLimit: 30, playbackEnabled: true });
	mod.resetConfig();
	assert.equal(mod.config.resultLimit, 20);
	assert.equal(mod.config.playbackEnabled, false);
	assert.equal(store.has(CONFIG_KEY), false);
});
