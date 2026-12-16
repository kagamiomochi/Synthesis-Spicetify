// The marker file that setup-wisp.mjs writes into the placeholder folder. It holds the folder's absolute path,
// so that the extension can register the folder as a Local Files source without Spotify's own folder dialog,
// and it proves that the folder chosen in the browser's dialog is the one the setup script prepared.
// This file is independent of Spicetify so that it can be tested in Node.

export const MARKER_FILE = ".synthesis-placeholders";

const ABSOLUTE_PATH = /^(?:\/|[A-Za-z]:[\\/]|\\\\)/;
const lastSegment = (path) => path.replace(/\\/g, "/").replace(/\/+$/, "").split("/").pop();

// Returns the folder path written in the marker, or null when the text is not a valid marker for a folder
// called `dirName` (unreadable JSON, unknown version, a relative path, or a path that ends in another folder,
// for example after the folder was renamed or copied from another PC).
export function parseMarker(text, dirName) {
	let marker;
	try {
		marker = JSON.parse(text);
	} catch {
		return null;
	}
	const path = marker?.path;
	if (marker?.version !== 1 || typeof path !== "string" || !ABSOLUTE_PATH.test(path)) return null;
	return lastSegment(path).toLowerCase() === String(dirName).toLowerCase() ? path : null;
}
