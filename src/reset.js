// Wipes what this extension keeps in localStorage, for the "reset everything" button.

import { STORAGE_PREFIX } from "./constants.js";
import { logWarn } from "./log.js";

// Removes every localStorage entry whose key starts with STORAGE_PREFIX (settings, saved tracks, the last track,
// the look-up cache, the SoundCloud client_id). Matching by prefix covers a key that is added later as well.
// Returns the removed keys.
export function wipeLocalStorage() {
	const removed = [];
	try {
		const keys = [];
		// Collect first: removing while walking by index would skip entries.
		for (let i = 0; i < localStorage.length; i++) {
			const key = localStorage.key(i);
			if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
		}
		for (const key of keys) {
			localStorage.removeItem(key);
			removed.push(key);
		}
	} catch (error) {
		logWarn("Failed to wipe local storage", error);
	}
	return removed;
}
