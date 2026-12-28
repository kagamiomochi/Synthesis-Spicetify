// The playlist picker and the action menu of a result row.

import { config } from "../config.js";
import { h } from "../dom.js";
import { isSpotify } from "../handoff/native.js";
import { addToQueue } from "../handoff/actions.js";
import { t } from "../i18n/index.js";
import { ICONS } from "../icons.js";
import { saveTrackToPlaylist } from "./registry.js";
import { openInBrowser } from "../providers/index.js";
import { notify } from "../util.js";
import { logError, logWarn } from "../log.js";

// ---- Popups next to a result's "..." button: the action menu and the playlist picker ----
let picker = null;
let pickerAnchor = null;

function closePicker() {
	picker?.remove();
	picker = null;
	if (pickerAnchor) {
		pickerAnchor.setAttribute("aria-expanded", "false");
		// The row only shows its buttons while hovered, so keep them visible while a popup is open
		pickerAnchor.closest(".ss-actions")?.classList.remove("ss-menu-open");
		pickerAnchor = null;
	}
	document.removeEventListener("mousedown", onPickerOutside, true);
	document.removeEventListener("keydown", onPickerKey, true);
	document.removeEventListener("scroll", onPickerScroll, true);
}

// Shows a popup that belongs to the given button; only one popup is open at a time.
function attachPicker(popup, anchor) {
	picker = popup;
	pickerAnchor = anchor;
	anchor.setAttribute("aria-expanded", "true");
	anchor.closest(".ss-actions")?.classList.add("ss-menu-open");
	document.body.append(popup);
	document.addEventListener("mousedown", onPickerOutside, true);
	document.addEventListener("keydown", onPickerKey, true);
	document.addEventListener("scroll", onPickerScroll, true);
}

function onPickerOutside(event) {
	// A press on the button itself is left to its click handler, which toggles the popup
	if (picker && !picker.contains(event.target) && !pickerAnchor?.contains(event.target)) closePicker();
}

// The popup is fixed to the window, so it would be left behind when the page scrolls
function onPickerScroll(event) {
	if (picker && !picker.contains(event.target)) closePicker();
}

function onPickerKey(event) {
	if (!picker) return;
	if (event.key === "Escape") {
		const anchor = pickerAnchor;
		closePicker();
		anchor?.focus();
	} else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && picker.classList.contains("ss-menu")) {
		const items = [...picker.querySelectorAll(".ss-menu-item")];
		const step = event.key === "ArrowDown" ? 1 : -1;
		items[(items.indexOf(document.activeElement) + step + items.length) % items.length]?.focus();
		event.preventDefault();
	}
}

// Menu behind the "..." button of a result: play next, add to queue, save to a playlist, open in browser.
export function toggleActionMenu(track, anchor) {
	if (picker && pickerAnchor === anchor) {
		closePicker();
		return;
	}
	openActionMenu(track, anchor);
}

function openActionMenu(track, anchor) {
	closePicker();
	// Without playback enabled a result only offers "open in browser"
	const entries = isSpotify(track) || config.playbackEnabled
		? [
				{ icon: ICONS.playNext, label: t("playNext"), run: () => addToQueue(track, { next: true }) },
				{ icon: ICONS.plus, label: t("addQueue"), run: () => addToQueue(track) },
				{ icon: ICONS.savePlaylist, label: t("saveToPlaylist"), run: () => openPlaylistPicker(track, anchor) }
			]
		: [];
	entries.push({ icon: ICONS.external, label: t(isSpotify(track) ? "openInSpotify" : "openBrowser"), run: () => openInBrowser(track) });

	const popup = h(
		"div",
		{ class: "ss-picker ss-menu", role: "menu" },
		...entries.map((entry) =>
			h(
				"button",
				{
					class: "ss-menu-item",
					role: "menuitem",
					title: entry.label,
					onClick: () => {
						closePicker();
						entry.run();
					}
				},
				h("span", { class: "ss-menu-icon", html: entry.icon }),
				h("span", { class: "ss-menu-label" }, entry.label)
			)
		)
	);
	attachPicker(popup, anchor);

	// Below the button with the right edges aligned; above it when there is no room below
	const rect = anchor.getBoundingClientRect();
	const width = popup.offsetWidth;
	const height = popup.offsetHeight;
	const below = rect.bottom + 4;
	const top = below + height > window.innerHeight - 8 ? rect.top - 4 - height : below;
	popup.style.left = `${Math.max(8, Math.min(window.innerWidth - width - 8, rect.right - width))}px`;
	popup.style.top = `${Math.max(8, top)}px`;
	popup.querySelector(".ss-menu-item")?.focus();
}

// The playlist page that is open right now, if any (works without any internal API).
function currentPlaylist() {
	const match = (Spicetify.Platform.History.location?.pathname || "").match(/^\/playlist\/([A-Za-z0-9]+)/);
	return match ? { uri: `spotify:playlist:${match[1]}`, name: t("currentPlaylist") } : null;
}

// The user's playlists from the sidebar library, folders flattened. Uses an internal API.
export async function listPlaylists() {
	const api = Spicetify.Platform?.RootlistAPI;
	if (typeof api?.getContents !== "function") return [];
	const root = await api.getContents();
	const found = [];
	const walk = (items) => {
		for (const item of items ?? []) {
			if (item.type === "folder") walk(item.items);
			else if (item.type === "playlist" && item.uri) found.push({ uri: item.uri, name: item.name || item.uri });
		}
	};
	walk(root?.items);
	return found;
}

export async function openPlaylistPicker(track, anchor) {
	closePicker();
	const list = h("div", { class: "ss-picker-list" }, h("div", { class: "ss-picker-note" }, t("loadingPlaylists")));
	const popup = h("div", { class: "ss-picker", role: "menu" }, h("div", { class: "ss-picker-head" }, t("pickPlaylist")), list);
	attachPicker(popup, anchor);

	// Below the button, right edges aligned, kept inside the window. Near the bottom (the player bar) it opens
	// upward instead, anchored by its bottom edge so that it can grow while the playlists load.
	const rect = anchor.getBoundingClientRect();
	popup.style.left = `${Math.max(8, Math.min(window.innerWidth - 288, rect.right - 280))}px`;
	if (rect.bottom + 4 + 320 > window.innerHeight - 8) {
		popup.style.bottom = `${Math.max(8, window.innerHeight - rect.top + 4)}px`;
	} else {
		popup.style.top = `${Math.max(8, rect.bottom + 4)}px`;
	}

	const choose = (playlist) => {
		closePicker();
		saveTrackToPlaylist(track, playlist).catch((error) => {
			if (error?.name === "AbortError") return; // the folder dialog was cancelled
			logError("saving failed", error);
			notify(t("saveFailed", error?.message || error), true);
		});
	};

	let playlists = [];
	try {
		playlists = await listPlaylists();
	} catch (error) {
		logWarn("failed to list playlists", error);
	}
	if (picker !== popup) return; // closed while the list was loading
	const open = currentPlaylist();
	const entries = open ? [open, ...playlists.filter((playlist) => playlist.uri !== open.uri)] : playlists;
	list.replaceChildren(
		...(entries.length
			? entries.map((playlist) => h("button", { class: "ss-picker-item", title: playlist.name, onClick: () => choose(playlist) }, playlist.name))
			: [h("div", { class: "ss-picker-note" }, t("noPlaylists"))])
	);
}