// Minimal stand-ins for the browser / Spotify globals that some modules touch while they are being imported.
// Import this file first (before the module under test) for its side effects; the test runner gives every
// test file its own process, so nothing leaks between files.

globalThis.Spicetify ??= {
	Locale: { getLocale: () => "ja" },
	showNotification() {},
	Platform: {},
};
// state.js creates an audio element at import time.
globalThis.Audio ??= class {};

// An in-memory localStorage.
export function installLocalStorage(initial = {}) {
	const store = new Map(Object.entries(initial));
	globalThis.localStorage = {
		get length() {
			return store.size;
		},
		key: (index) => [...store.keys()][index] ?? null,
		getItem: (key) => store.get(key) ?? null,
		setItem: (key, value) => void store.set(key, String(value)),
		removeItem: (key) => void store.delete(key),
	};
	return store;
}

// navigator.language is a read-only getter in Node, so it is replaced on globalThis.
export function setNavigatorLanguage(language) {
	Object.defineProperty(globalThis, "navigator", { value: { language }, configurable: true, writable: true });
}

let importCount = 0;
// Imports a module again with a fresh module state (for modules that read globals while loading).
export const importFresh = (relativeUrl) => import(`${new URL(relativeUrl, import.meta.url).href}?fresh=${++importCount}`);
