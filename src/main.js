// Entry point of the bundle (synthesis-spicetify.js is built from src/ with `npm run build`).
//
// Nothing else is loaded before Spicetify is ready: the modules below read Spicetify's globals while they run,
// so app.js is imported only after boot.js has seen them.

import { waitForSpicetify } from "./boot.js";

(async function SynthesisSpicetify() {
	if (!(await waitForSpicetify())) return;
	const { start } = await import("./app.js");
	start();
})();
