// Display details (title, artist, cover) of a placeholder's title tag.

import { scheduleDisplayRewrite } from "./rewrite.js";
import { parsePlaceholderTitle, placeholderTitle } from "../placeholders/tags.js";
import { displayInfo, displayInfoOf, savedTracks } from "../playback/saved.js";
import { runtime } from "../playback/state.js";
import { providers } from "../providers/index.js";

// ---- Showing real names for placeholders ----
// A placeholder file carries the real artist and title, and an identity album ("Synthesis <key>"), so only the
// album text of a tracklist row and the cover art need work: both are put in place here. Only the DOM text is
// rewritten: nothing is written to the file or to Spotify's data.

const displayFetchedAt = new Map(); // title tag -> time of the last lookup, so a failure is retried only rarely

function savedByTitle(title) {
	if (!runtime.savedTitleIndex) {
		runtime.savedTitleIndex = new Map();
		for (const track of Object.values(savedTracks)) {
			if (!providers[track.provider]) continue;
			const tag = placeholderTitle(track);
			if (!runtime.savedTitleIndex.has(tag)) runtime.savedTitleIndex.set(tag, track);
		}
	}
	return runtime.savedTitleIndex.get(title) ?? null;
}

// Display details of a placeholder's title tag, or null while they are still being looked up.
export function lookupDisplay(title) {
	const known = displayInfo.get(title);
	if (known) return known;
	const saved = savedByTitle(title);
	if (saved?.title) {
		const info = displayInfoOf(saved);
		displayInfo.set(title, info);
		return info;
	}
	fetchDisplay(title);
	return null;
}

// No stored mapping (for example the extension data was cleared): ask the service about the ID, if it can say.
async function fetchDisplay(title) {
	const parsed = parsePlaceholderTitle(title);
	if (!parsed?.provider.fetchDisplay) return;
	if (Date.now() - (displayFetchedAt.get(title) || 0) < 60000) return;
	displayFetchedAt.set(title, Date.now());
	try {
		const info = await parsed.provider.fetchDisplay(parsed.id);
		if (!info?.title) return;
		displayInfo.set(title, info);
		scheduleDisplayRewrite(true);
	} catch (error) {
		console.warn("[Synthesis Spicetify] display lookup failed", title, error);
	}
}