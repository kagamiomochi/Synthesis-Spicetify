// Removing placeholder files that nothing refers to any more.

import { t } from "../i18n/index.js";
import { handleStore } from "./folder.js";
import { listPlaylists } from "./picker.js";
import { placeholderJobs } from "./registry.js";
import { keyOfAlbum, keyOfItem, parsePlaceholderTitle, placeholderTitle } from "./tags.js";
import { loadLastPlayed, placeholderTracks, savedTracks } from "../playback/saved.js";
import { state } from "../playback/state.js";
import { providers } from "../providers/index.js";
import { notify } from "../util.js";
import { logWarn } from "../log.js";

// ---- Placeholder cleanup: removing placeholder files that nothing refers to any more ----
// Every played or queued track leaves a silent MP3 behind in the placeholder folder. A file is only needed
// while something still points at it, so the ones that no playlist, queue or session uses are deleted.
// Anything that cannot be ruled out as "in use" is kept: a failed lookup cancels the whole cleanup.

const CLEANUP_MIN_AGE_MS = 24 * 60 * 60 * 1000; // newer files may still be in a queue that is being built; the background cleanup keeps them, an interactive run does not
export const recentlyDeleted = new Set(); // title tags of files deleted this session: Spotify's index may still list them
let cleanupJob = null;

// The key of the placeholder a spotify:local:<artist>:<album>:<title>:<seconds> URI belongs to: from its album
// tag. Null when the URI is not a placeholder's.
export function keyOfLocalUri(uri) {
	const parts = String(uri ?? "").split(":");
	if (parts[0] !== "spotify" || parts[1] !== "local" || parts.length < 6) return null;
	try {
		return keyOfAlbum(decodeURIComponent(parts[3].replace(/\+/g, " ")));
	} catch {
		return null;
	}
}

// Title tags of every placeholder that may still be needed. Throws when that cannot be determined for sure.
async function collectProtectedTitles() {
	const used = new Set();
	const add = (title) => {
		if (title && parsePlaceholderTitle(title)) used.add(String(title).trim());
	};
	const addItem = (item) => {
		const uri = item?.uri;
		if (typeof uri !== "string" || !uri.startsWith("spotify:local:")) return;
		add(keyOfLocalUri(uri));
		add(keyOfItem(item));
	};

	// Made or saved by this extension (saved ones are a second line of defence in case the playlist read is incomplete)
	for (const track of [...placeholderTracks.values(), ...Object.values(savedTracks)]) {
		if (providers[track?.provider]) add(placeholderTitle(track));
	}
	// The track that is brought back at the next start
	const last = loadLastPlayed();
	if (last && providers[last.track.provider]) add(placeholderTitle(last.track));
	// What Spotify is playing or about to play
	addItem(Spicetify.Player.data?.item);
	addItem({ uri: state.placeholderUri });
	for (const entry of Spicetify.Queue?.nextTracks ?? []) addItem(entry?.contextTrack);

	// Every playlist of the library
	const rootlist = Spicetify.Platform?.RootlistAPI;
	const playlistApi = Spicetify.Platform?.PlaylistAPI;
	if (typeof rootlist?.getContents !== "function" || typeof playlistApi?.getContents !== "function") {
		throw new Error("playlist APIs are not available");
	}
	for (const playlist of await listPlaylists()) {
		const contents = await playlistApi.getContents(playlist.uri);
		const items = contents?.items;
		if (!Array.isArray(items)) throw new Error(`unreadable playlist ${playlist.uri}`);
		const total = contents.totalLength ?? contents.total;
		if (typeof total === "number" && items.length < total) throw new Error(`truncated playlist ${playlist.uri}`);
		items.forEach(addItem);
	}
	return used;
}

// The stored folder handle with write permission, or null. Only `interactive` calls (made from a click) may
// show the permission prompt; the folder picker is never opened here.
async function getCleanupDir(interactive) {
	const dir = await handleStore("readonly", (store) => store.get("dir"));
	if (!dir) return { status: "nofolder" };
	let permission = await dir.queryPermission({ mode: "readwrite" });
	if (permission !== "granted" && interactive) permission = await dir.requestPermission({ mode: "readwrite" });
	return permission === "granted" ? { dir } : { status: "permission" };
}

async function runCleanup(interactive) {
	if (placeholderJobs.size) return { status: "busy" };
	const folder = await getCleanupDir(interactive);
	if (!folder.dir) return { status: folder.status };
	const { dir } = folder;

	let used;
	try {
		used = await collectProtectedTitles();
	} catch (error) {
		logWarn("placeholder cleanup cancelled: could not tell which files are in use", error);
		return { status: "unsafe" };
	}

	const stale = [];
	for await (const [name, handle] of dir.entries()) {
		if (handle.kind !== "file") continue;
		// Only files named like the ones makePlaceholder writes ("<key>-<seconds>.mp3") are touched
		const match = /^(.+)-(\d+)\.mp3$/.exec(name);
		const parsed = match && parsePlaceholderTitle(match[1]);
		if (!parsed || used.has(match[1])) continue;
		const file = await handle.getFile();
		// Only the background cleanup respects the age limit; an interactive run deletes everything unused.
		if (!interactive && Date.now() - file.lastModified < CLEANUP_MIN_AGE_MS) continue;
		stale.push({ name, title: match[1], size: file.size });
	}

	let removed = 0;
	let bytes = 0;
	for (const { name, title, size } of stale) {
		if (placeholderJobs.size) break; // a placeholder is being made: stop and leave the rest for next time
		try {
			await dir.removeEntry(name);
			recentlyDeleted.add(title);
			removed++;
			bytes += size;
		} catch (error) {
			logWarn(`could not delete ${name}`, error);
		}
	}
	return { status: "done", removed, bytes };
}

// Runs one cleanup at a time. Never throws; the result tells what happened.
export function cleanupPlaceholders({ interactive = false } = {}) {
	cleanupJob ??= runCleanup(interactive)
		.catch((error) => {
			logWarn("placeholder cleanup failed", error);
			return { status: "failed" };
		})
		.finally(() => {
			cleanupJob = null;
		});
	return cleanupJob;
}

export function reportCleanup(result, interactive) {
	if (result.status === "done") {
		if (result.removed) notify(t("cleanupDone", result.removed, (result.bytes / 1048576).toFixed(1)));
		else if (interactive) notify(t("cleanupNothing"));
		return;
	}
	// A background run stays quiet unless something was actually removed
	if (!interactive) return;
	const keys = { nofolder: "cleanupNoFolder", permission: "cleanupPermission", unsafe: "cleanupUnsafe", busy: "cleanupBusy" };
	notify(t(keys[result.status] ?? "cleanupFailed"), result.status !== "nofolder" && result.status !== "busy");
}