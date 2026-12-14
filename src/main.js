// Entry point of the bundle (synthesis-spicetify.js is built from src/ with `npm run build`).
//
// Nothing else is loaded before Spicetify is ready: the modules below read Spicetify's globals while they run,
// so app.js is imported only after boot.js has seen them.

import { waitForSpicetify } from "./boot.js";
import { logError } from "./log.js";

(async function SynthesisSpicetify() {
	// A second copy (for example one from the Marketplace and one copied by hand) would run every timer and
	// observer twice. The flag is set right away because waiting for Spicetify can take a while.
	if (window.SynthesisSpicetify || window.__synthesisSpicetifyBooting) {
		console.warn("[Synthesis Spicetify] Already loaded, skipping this copy.");
		return;
	}
	window.__synthesisSpicetifyBooting = true;

	try {
		if (!(await waitForSpicetify())) return;
		const { start } = await import("./app.js");
		start();
	} catch (error) {
		// An error while the modules load or start would otherwise be an unhandled rejection with no context.
		logError("Failed to start", error);
	}
})();
