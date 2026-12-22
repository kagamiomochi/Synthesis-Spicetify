import { installLocalStorage } from "./helpers/browser.mjs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { CONFIG_KEY } from "../src/constants.js";
import { config, resetConfig } from "../src/config.js";
import { cancelInstallCheck, runInstallCheck } from "../src/install-check.js";

for (const method of ["log", "warn", "error"]) console[method] = () => {};

const CHECK_KEY = "synthesis-spicetify:install-check";

function fresh(initial) {
	const store = installLocalStorage(initial);
	resetConfig();
	for (const [key, value] of Object.entries(initial ?? {})) store.set(key, value);
	return store;
}

async function run(result) {
	const calls = { probe: 0, enabled: 0 };
	const value = await runInstallCheck({
		probe: async () => (calls.probe++, result),
		onEnabled: () => calls.enabled++,
	});
	return { value, ...calls };
}

test("a working public Wisp enables playback", async () => {
	const store = fresh();
	assert.deepEqual(await run(true), { value: true, probe: 1, enabled: 1 });
	assert.equal(config.playbackEnabled, true);
	assert.equal(config.publicPlayback, true);
	assert.equal(store.get(CHECK_KEY), "done");
});

test("a rejected public Wisp changes nothing and is not tried again", async () => {
	const store = fresh();
	assert.deepEqual(await run(false), { value: false, probe: 1, enabled: 0 });
	assert.equal(config.playbackEnabled, false);
	assert.equal(store.has(CONFIG_KEY), false);
	assert.equal((await run(true)).probe, 0);
});

test("an existing user is not checked", async () => {
	fresh({ [CONFIG_KEY]: "{}" });
	assert.equal((await run(true)).probe, 0);
});

test("operating the switch cancels the check", async () => {
	const store = fresh();
	let finish;
	const promise = runInstallCheck({
		probe: () => new Promise((resolve) => (finish = resolve)),
		onEnabled: () => assert.fail("must not be enabled"),
	});
	cancelInstallCheck();
	finish(true);
	assert.equal(await promise, false);
	assert.equal(config.playbackEnabled, false);
	assert.equal(store.get(CHECK_KEY), "done");
});
