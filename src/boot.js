// Waits until Spicetify has everything this extension needs.

import { sleep } from "./util.js";

// Resolves with false when Spicetify did not become ready within about 30 seconds.
export async function waitForSpicetify() {
	for (let i = 0; i < 150; i++) {
		if (
			window.Spicetify?.Player?.addEventListener &&
			Spicetify.Platform?.History &&
			Spicetify.Menu &&
			Spicetify.PopupModal &&
			Spicetify.showNotification
		) {
			break;
		}
		await sleep(200);
	}
	if (!window.Spicetify?.Platform?.History) {
		console.error("[Synthesis Spicetify] Spicetify did not become ready, aborting.");
		return false;
	}
	return true;
}
