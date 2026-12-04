// Finding the DOM nodes that belong to a placeholder.

// True inside this extension's own UI. <body> is skipped on purpose: it carries "ss-takeover" while a
// non-Spotify track is playing, and that must not count as "inside our UI".
export function isOwnUi(el) {
	for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
		for (const name of el.classList) if (name.startsWith("ss-")) return true;
	}
	return false;
}
