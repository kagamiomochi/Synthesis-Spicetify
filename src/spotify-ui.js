// The parts of Spotify's own page that this extension relies on, in one place, so that the connection test can
// check them. Spotify can rename any of them in an update.

import { logWarn } from "./log.js";

// The scrolling content of the main view. The first selector is the one known to work; the rest are
// best-effort fallbacks for a renamed class.
export const SCROLL_SELECTORS = [".main-view-container__scroll-node-child", ".Root__main-view [data-overlayscrollbars-viewport]"];
export const MAIN_VIEW_SELECTOR = ".Root__main-view";
export const NOW_PLAYING_SELECTOR = '[data-testid="now-playing-widget-v2"]';
export const NPV_ROOT_SELECTOR = '[data-npv-root="true"]';
export const COVER_SELECTOR = '[data-testid="cover-art-slot"]';
export const NPV_BUTTON_SELECTOR = '[data-testid="control-button-npv"]'; // Spotify's button that toggles the Now Playing panel
// The lyrics button goes in front of the first of these that exists.
export const ANCHOR_SELECTORS = ['[data-testid="lyrics-button"]', NPV_BUTTON_SELECTOR, '[data-testid="control-button-queue"]', '[data-testid="volume-bar-toggle-mute-button"]'];
export const SHELF_SELECTORS = ['section[data-testid="component-shelf"]', "section.main-shelf-shelf", '[data-testid="home-page"] section'];

const warned = new Set();
function warnOnce(message) {
	if (warned.has(message)) return;
	warned.add(message);
	logWarn(message);
}

export function findScrollNode(doc = document) {
	for (const selector of SCROLL_SELECTORS) {
		const node = doc.querySelector(selector);
		if (!node) continue;
		if (selector !== SCROLL_SELECTORS[0]) warnOnce(`Spotify's scroll area was found by a fallback selector: ${selector}`);
		return node;
	}
	warnOnce("Spotify's scroll area was not found (run the connection test in the settings)");
	return null;
}
