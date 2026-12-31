import { test } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser.mjs";
import { installLocalStorage } from "./helpers/browser.mjs";

installLocalStorage();
const { initShare, rewriteShareText } = await import("../src/ui/share.js");

test("a placeholder's local link becomes the original track link", () => {
	const link = "https://open.spotify.com/local/GNAB/Synthesis%20eaLk1x-AN-E/X%C3%8DCH%20LINH/318?si=5043d86f22c9408a";
	assert.equal(rewriteShareText(link), "https://music.youtube.com/watch?v=eaLk1x-AN-E");
});

test("other text is left alone", () => {
	for (const text of ["https://open.spotify.com/local/a/My%20Album/b/10", "https://open.spotify.com/track/abc", "hello", undefined]) {
		assert.equal(rewriteShareText(text), text);
	}
});

test("the share button's ClipboardItem is rewritten too", async () => {
	globalThis.ClipboardItem = class {
		constructor(data) {
			this.data = data;
			this.types = Object.keys(data);
		}
		async getType(type) {
			return this.data[type];
		}
	};
	let written;
	Object.defineProperty(globalThis, "navigator", { value: { clipboard: { write: async (items) => (written = items) } }, configurable: true });
	Spicetify.ContextMenu = { Item: class { register() {} } };
	initShare();
	const link = "https://open.spotify.com/local/GNAB/Synthesis%20eaLk1x-AN-E/title/318?si=1";
	await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([link], { type: "text/plain" }) })]);
	const blob = await written[0].getType("text/plain");
	assert.equal(await blob.text(), "https://music.youtube.com/watch?v=eaLk1x-AN-E");
});
