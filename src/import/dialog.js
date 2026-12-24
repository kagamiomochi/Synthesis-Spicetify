// The dialog that fills a playlist with the tracks a transfer (Tune My Music) could not find.

import { h } from "../dom.js";
import { t } from "../i18n/index.js";
import { logWarn } from "../log.js";
import { listPlaylists } from "../placeholders/picker.js";
import { ensurePlaceholder, saveTrackToPlaylist } from "../placeholders/registry.js";
import { requirePlayback } from "../playback/control.js";
import { providers } from "../providers/index.js";
import { formatTime, notify } from "../util.js";
import { rankMatches } from "./match.js";
import { parseTrackList } from "./parse.js";

const CANDIDATES = 5;

export async function openImport() {
	if (!requirePlayback()) return;
	const text = h("textarea", { rows: "5", placeholder: t("importPlaceholder") });
	const file = h("input", { type: "file", accept: ".csv,.txt" });
	const target = h("select", { class: "ss-import-select" });
	const status = h("div", { class: "ss-desc" });
	const results = h("div", { class: "ss-import-list" });
	const searchButton = h("button", { class: "ss-primary", onClick: () => search() }, t("importSearch"));
	const addButton = h("button", { class: "ss-primary", style: "display:none", onClick: () => add() });
	const content = h(
		"div",
		{ class: "ss-settings" },
		h("div", { class: "ss-desc" }, t("importIntro")),
		h("label", {}, t("importFile")),
		file,
		text,
		h("label", {}, t("pickPlaylist")),
		target,
		h("div", { class: "ss-buttons" }, searchButton, addButton),
		status,
		results
	);
	let rows = [];

	const count = () => {
		const chosen = rows.filter((row) => row.check.checked).length;
		addButton.textContent = t("importAdd", chosen);
		addButton.disabled = !chosen;
	};
	const selectListed = () => {
		const name = parseTrackList(text.value)[0]?.playlist;
		const option = [...target.options].find((item) => item.textContent === name);
		if (option) target.value = option.value;
	};
	file.addEventListener("change", async () => {
		if (!file.files[0]) return;
		text.value = await file.files[0].text();
		selectListed();
	});
	text.addEventListener("change", selectListed);

	function resultRow(wanted, matches) {
		const check = h("input", { type: "checkbox" });
		check.checked = Boolean(matches[0]?.confident);
		check.disabled = !matches.length;
		check.addEventListener("change", count);
		const choice = h(
			"select",
			{ class: "ss-import-select" },
			...matches.map(({ track }, i) =>
				h("option", { value: String(i) }, `${track.title} / ${track.artists.join(", ")} ${formatTime(track.durationMs)}`)
			)
		);
		// Picking another candidate by hand means it is wanted.
		choice.addEventListener("change", () => {
			check.checked = true;
			count();
		});
		const note = !matches.length ? t("importNone") : matches[0].confident ? "" : t("importCheck");
		const node = h(
			"div",
			{ class: "ss-import-row" },
			check,
			h("div", {}, h("div", {}, [wanted.artist, wanted.title].filter(Boolean).join(" - "), note && h("em", {}, ` ${note}`)), matches.length ? choice : null)
		);
		return { check, node, track: () => matches[Number(choice.value)].track };
	}

	async function search() {
		const wanted = parseTrackList(text.value);
		if (!wanted.length) return;
		searchButton.disabled = true;
		addButton.style.display = "none";
		results.replaceChildren();
		rows = [];
		let failures = 0;
		for (const [i, item] of wanted.entries()) {
			if (!content.isConnected) return; // the dialog was closed
			status.textContent = t("importSearching", i + 1, wanted.length);
			let matches = [];
			try {
				const found = await providers.youtube.search(`${item.title} ${item.artist}`.trim(), CANDIDATES);
				matches = rankMatches(item, found);
				failures = 0;
			} catch (error) {
				logWarn("import search failed", error);
				if (++failures >= 3) {
					status.textContent = t("importStopped", error?.message || error);
					searchButton.disabled = false;
					return;
				}
			}
			const row = resultRow(item, matches);
			rows.push(row);
			results.append(row.node);
		}
		status.textContent = "";
		searchButton.disabled = false;
		addButton.style.display = "";
		count();
	}

	async function add() {
		const playlist = { uri: target.value };
		const chosen = rows.filter((row) => row.check.checked);
		if (!playlist.uri || !chosen.length) return;
		addButton.disabled = true;
		searchButton.disabled = true;
		let present = null; // URIs already in the playlist, read after the first placeholder
		let added = 0;
		let failures = 0;
		for (const [i, row] of chosen.entries()) {
			status.textContent = t("importAdding", i + 1, chosen.length);
			try {
				const track = row.track();
				// Nothing is awaited before this: the first call may need the click for the folder dialog.
				const uri = await ensurePlaceholder(track);
				present ??= new Set(
					((await Spicetify.Platform.PlaylistAPI.getContents(playlist.uri))?.items ?? []).map((item) => item.uri)
				);
				if (!present.has(uri)) {
					await saveTrackToPlaylist(track, playlist);
					present.add(uri);
					added++;
				}
				row.check.checked = false;
				failures = 0;
			} catch (error) {
				logWarn("import could not add a track", error);
				if (error?.name === "AbortError" || ++failures >= 3) {
					notify(t("saveFailed", error?.message || error), true);
					break;
				}
			}
		}
		status.textContent = t("importDone", added, rows.filter((row) => row.check.checked).length);
		searchButton.disabled = false;
		count();
	}

	Spicetify.PopupModal.display({ title: t("importTitle"), content, isLarge: true });
	try {
		for (const playlist of await listPlaylists()) target.append(h("option", { value: playlist.uri }, playlist.name));
		selectListed();
	} catch (error) {
		logWarn("failed to list playlists", error);
	}
	if (!target.options.length) status.textContent = t("noPlaylists");
}
