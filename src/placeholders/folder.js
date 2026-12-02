// The placeholder folder (File System Access), Local Files setup and finding a placeholder's URI.

import { config, saveConfig } from "../config.js";
import { t } from "../i18n/index.js";
import { placeholderAlbum, placeholderArtist, placeholderName } from "./tags.js";
import { trackKey } from "../playback/audio-cache.js";
import { placeholderTracks, savedTracks } from "../playback/saved.js";
import { notify, sleep } from "../util.js";

const HANDLE_DB = "synthesis-spicetify";

// Escapes one URI field the way Spotify does for local files: A-Z a-z 0-9 - . _ ~ stay, a space becomes
// "+", and every other UTF-8 byte becomes %XX. Both a mismatch and a missing file make the playlist row
// unplayable, so waitForLocalUri() below prefers the URI Spotify reports itself.
function encodeLocalField(value) {
	return Array.from(new TextEncoder().encode(value), (byte) => {
		if (byte === 0x20) return "+";
		const char = String.fromCharCode(byte);
		return /[A-Za-z0-9\-._~]/.test(char) ? char : "%" + byte.toString(16).toUpperCase().padStart(2, "0");
	}).join("");
}

const localUri = (artist, album, title, seconds) =>
	`spotify:local:${encodeLocalField(artist)}:${encodeLocalField(album)}:${encodeLocalField(title)}:${seconds}`;

// The placeholder folder handle is kept in IndexedDB so the folder only has to be chosen once.
function openHandleDb() {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(HANDLE_DB, 1);
		request.onupgradeneeded = () => request.result.createObjectStore("handles");
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

export async function handleStore(mode, run) {
	const db = await openHandleDb();
	try {
		return await new Promise((resolve, reject) => {
			const request = run(db.transaction("handles", mode).objectStore("handles"));
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => reject(request.error);
		});
	} finally {
		db.close();
	}
}

// Returns a writable handle of the placeholder folder. Call it from a click handler: both the folder
// picker and the permission prompt need a user gesture.
export async function getPlaceholderDir() {
	let dir = null;
	try {
		dir = await handleStore("readonly", (store) => store.get("dir"));
		if (dir) {
			let permission = await dir.queryPermission({ mode: "readwrite" });
			if (permission !== "granted") permission = await dir.requestPermission({ mode: "readwrite" });
			if (permission === "granted") return dir;
		}
	} catch (error) {
		console.warn("[Synthesis Spicetify] stored folder is not usable", error);
	}
	notify(config.placeholderFolder ? t("pickFolderAt", config.placeholderFolder) : t("pickFolder"));
	dir = await window.showDirectoryPicker({ id: "synthesis-saved", mode: "readwrite" });
	// The picker only returns a handle (no path), so the folder name is the only thing that can be compared.
	const registeredName = normalizeFolder(config.placeholderFolder).split("/").pop();
	if (registeredName && dir.name !== registeredName) notify(t("folderMismatch", config.placeholderFolder), true);
	try {
		await handleStore("readwrite", (store) => store.put(dir, "dir"));
	} catch (error) {
		console.warn("[Synthesis Spicetify] failed to remember the folder", error);
	}
	return dir;
}

// Compares folder paths regardless of separator style, a trailing separator and (on Windows) letter case.
const normalizeFolder = (path) => {
	const normalized = String(path || "").replace(/\\/g, "/").replace(/\/+$/, "");
	return /^[a-z]:/i.test(normalized) ? normalized.toLowerCase() : normalized;
};

// Turns on Spotify's Local Files and registers the placeholder folder as a source, using Spotify's own
// LocalFilesAPI. Returns "ready", "added", "cancelled", "failed" or "unsupported". It needs no user gesture.
export async function setupLocalFiles() {
	const api = Spicetify.Platform?.LocalFilesAPI;
	const required = ["getIsEnabled", "setIsEnabled", "getSources", "addFolder", "browseForFolder"];
	if (!api || required.some((name) => typeof api[name] !== "function")) return "unsupported";
	const hasFolder = async (path) => {
		const wanted = normalizeFolder(path);
		const sources = await api.getSources();
		return (sources?.folders ?? []).some((folder) => normalizeFolder(folder.path) === wanted);
	};
	// The source list can lag a little behind addFolder, so look a few times before giving up.
	const waitForFolder = async (path) => {
		for (let i = 0; i < 10; i++) {
			if (await hasFolder(path)) return true;
			await sleep(500);
		}
		return false;
	};
	try {
		if (!api.getIsEnabled()) {
			api.setIsEnabled(true); // returns nothing; the pending flag is private, so it is only read defensively
			for (let i = 0; i < 20 && api._hasPendingEnabledChange; i++) await sleep(250);
		}
		if (config.placeholderFolder && (await hasFolder(config.placeholderFolder))) return "ready";
		notify(t("localFilesPick"));
		const picked = await api.browseForFolder();
		if (!picked?.path) return "cancelled";
		if (!(await hasFolder(picked.path))) {
			await api.addFolder({ path: picked.path });
			if (!(await waitForFolder(picked.path))) return "failed";
		}
		saveConfig({ placeholderFolder: picked.path });
		return "added";
	} catch (error) {
		console.warn("[Synthesis Spicetify] could not set up local files", error);
		return "failed";
	}
}

// Waits until Spotify's local file index lists the new placeholder and returns the URI Spotify uses for
// it (null on timeout). Without the index API the URI we computed ourselves is trusted.
export async function waitForLocalUri(expected, { album, seconds }) {
	const api = Spicetify.Platform?.LocalFilesAPI;
	if (typeof api?.getTracks !== "function") return expected;
	const deadline = Date.now() + 15000;
	while (Date.now() < deadline) {
		try {
			const tracks = (await api.getTracks()) ?? [];
			const exact = tracks.find((track) => track.uri === expected);
			if (exact) return exact.uri;
			// The album tag is unique per track, so it identifies the file even when Spotify spells the
			// artist or title differently from what was written (it may trim or normalise them).
			const loose = tracks.find(
				(track) => track.album?.name === album && Math.round((track.duration?.milliseconds ?? 0) / 1000) === seconds
			);
			if (loose) return loose.uri;
		} catch (error) {
			console.warn("[Synthesis Spicetify] local files index not readable yet", error);
		}
		await sleep(500);
	}
	return null;
}

// Two different tracks can share artist, title and length. They must not share a URI, so the length
// moves up by a second until the URI is free (or already belongs to the same track).
export function pickLocalUri(track, seconds) {
	for (let i = 0; i < 30; i++, seconds++) {
		const uri = localUri(placeholderArtist(track), placeholderAlbum(track), placeholderName(track), seconds);
		const owner = savedTracks[uri];
		if (!owner || trackKey(owner) === trackKey(track)) return { uri, seconds };
	}
	throw new Error("too many saved tracks share this title and length");
}

// The URI Spotify's local file index uses for a placeholder, or null while it is not listed (or the index
// cannot be read).
export async function findIndexedUri(expected, { album, seconds }) {
	const api = Spicetify.Platform?.LocalFilesAPI;
	if (typeof api?.getTracks !== "function") return null;
	try {
		const tracks = (await api.getTracks()) ?? [];
		const loose = (track) => track.album?.name === album && Math.round((track.duration?.milliseconds ?? 0) / 1000) === seconds;
		return (tracks.find((track) => track.uri === expected) ?? tracks.find(loose))?.uri ?? null;
	} catch (error) {
		console.warn("[Synthesis Spicetify] local files index not readable", error);
		return null;
	}
}

// A track that already has a placeholder keeps its length, so that it keeps its URI even when a later
// search reports a slightly different duration.
export function knownSeconds(track) {
	const wanted = trackKey(track);
	let uri = null;
	for (const [key, other] of placeholderTracks) if (trackKey(other) === wanted) uri = key;
	uri ??= Object.keys(savedTracks).find((key) => trackKey(savedTracks[key]) === wanted) ?? null;
	const seconds = uri ? Number(uri.split(":").pop()) : NaN;
	return seconds > 0 ? seconds : null;
}