import { installLocalStorage } from "./helpers/browser.mjs";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { STORAGE_PREFIX } from "../src/constants.js";
import { wipeLocalStorage } from "../src/reset.js";

test("wipeLocalStorage removes every key of the extension and nothing else", () => {
	const store = installLocalStorage({
		"synthesis-spicetify:config": "{}",
		"synthesis-spicetify:saved": "{}",
		"synthesis-spicetify:last": "null",
		"synthesis-spicetify:on-spotify": "{}",
		"synthesis-spicetify:soundcloud-client-id": "abc",
		"synthesis-spicetify:added-later": "1",
		"spicetify-other:config": "{}",
		"synthesis-spicetify": "no colon, not ours",
		theme: "dark",
	});
	const removed = wipeLocalStorage();
	assert.equal(removed.length, 6);
	assert.deepEqual([...store.keys()].sort(), ["spicetify-other:config", "synthesis-spicetify", "theme"]);
});

test("wipeLocalStorage survives a missing or throwing localStorage", () => {
	globalThis.localStorage = {
		get length() {
			throw new Error("denied");
		},
	};
	assert.deepEqual(wipeLocalStorage(), []);
});

// A key that does not start with the prefix would survive the reset, so every *_KEY constant in src is checked.
test("every localStorage key constant in src uses the shared prefix", () => {
	const files = [];
	const walk = (dir) => {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const path = join(dir, entry.name);
			if (entry.isDirectory()) walk(path);
			else if (path.endsWith(".js")) files.push(path);
		}
	};
	walk(new URL("../src", import.meta.url).pathname);
	let found = 0;
	for (const file of files) {
		for (const match of readFileSync(file, "utf8").matchAll(/\b[A-Z_]*_KEY\s*=\s*["']([^"']+)["']/g)) {
			found++;
			assert.ok(match[1].startsWith(STORAGE_PREFIX), `${file}: "${match[1]}" does not start with ${STORAGE_PREFIX}`);
		}
	}
	assert.ok(found >= 4, "the key constants were not found");
});
