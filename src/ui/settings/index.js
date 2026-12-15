// The settings dialog.

import { config, resetConfig, saveConfig } from "../../config.js";
import { VERSION } from "../../constants.js";
import { runDiagnostics } from "../../diagnostics.js";
import { h } from "../../dom.js";
import { t } from "../../i18n/index.js";
import { clearAudioCache } from "../../playback/audio-cache.js";
import { closeTrack } from "../../playback/control.js";
import { state } from "../../playback/state.js";
import { resetNetwork } from "../../providers/index.js";
import { CLIENT_DEFS } from "../../providers/youtube/audio.js";
import { buildReport } from "../../report.js";
import { renderSearch } from "../search/page.js";
import { createCleanupSection, createHomeSection, createLyricsSection, createPlaybackSection, createRecommendSection, createRestoreSection, createScrobbleSection, createSpicySection } from "./sections.js";
import { createConfirmButton } from "./widgets.js";
import { copyText, notify } from "../../util.js";

export function openSettings() {
	const wisp = h("textarea", { rows: "3" });
	wisp.value = config.wispServers.join("\n");
	const clients = h("input", { type: "text" });
	clients.value = config.clients.join(", ");
	const output = h("pre", { style: "display:none" });
	const log = (line) => {
		output.style.display = "block";
		output.textContent += `${line}\n`;
		output.scrollTop = output.scrollHeight;
	};
	const parseList = (text, separator) => text.split(separator).map((item) => item.trim()).filter(Boolean);
	const sameList = (a, b) => a.length === b.length && a.every((item, i) => item === b[i]);
	// Settings apply as soon as they are edited. A field that is empty or invalid is left alone (the saved value
	// stays in effect) and is put back to the saved value when the field loses focus.
	let commitTimer = null;
	function commit(final = false) {
		clearTimeout(commitTimer);
		const wispList = parseList(wisp.value, "\n");
		const clientList = parseList(clients.value, ",");
		const unknown = clientList.filter((name) => !CLIENT_DEFS[name]);
		const badWisp = wispList.filter((url) => !/^wss?:\/\/\S+$/.test(url));
		const patch = {};
		if (wispList.length && !badWisp.length && !sameList(wispList, config.wispServers)) patch.wispServers = wispList;
		if (clientList.length && !unknown.length && !sameList(clientList, config.clients)) patch.clients = clientList;
		if (final) {
			if (unknown.length) notify(t("clientsInvalid", unknown.join(", ")), true);
			if (badWisp.length) notify(t("wispInvalid", badWisp.join(", ")), true);
			if (!wispList.length || badWisp.length) wisp.value = config.wispServers.join("\n");
			if (!clientList.length || unknown.length) clients.value = config.clients.join(", ");
		}
		if (!Object.keys(patch).length) return;
		saveConfig(patch);
		// Only the Wisp list changes the connection; the client list is read on every player request.
		if (patch.wispServers) resetNetwork();
	}
	const scheduleCommit = () => {
		clearTimeout(commitTimer);
		commitTimer = setTimeout(commit, 600);
	};
	for (const field of [wisp, clients]) {
		field.addEventListener("input", scheduleCommit);
		field.addEventListener("change", () => commit(true));
	}

	// The sections that only make sense while playback is enabled: the features built on the tracks played
	// with Synthesis, and scrobbling, which is mainly about those tracks. They are hidden while it is off.
	const recommendSection = createRecommendSection();
	const homeSection = createHomeSection();
	const lyricsSection = createLyricsSection();
	const spicySection = createSpicySection();
	const restoreSection = createRestoreSection();
	const scrobbleSection = createScrobbleSection();
	const cleanupSection = createCleanupSection();
	const playbackFeatures = [recommendSection, homeSection, lyricsSection, spicySection, restoreSection, scrobbleSection, cleanupSection];
	function showPlaybackFeatures() {
		for (const section of playbackFeatures) {
			for (const node of section.nodes) node.style.display = config.playbackEnabled ? "" : "none";
		}
	}
	const playbackSection = createPlaybackSection(showPlaybackFeatures);
	showPlaybackFeatures();
	const resetButton = createConfirmButton(t("resetSettings"), t("resetConfirm"), () => {
		// Defaults have playback off, so stop the current track like the switch does.
		if (config.playbackEnabled && state.status !== "idle") closeTrack();
		resetConfig();
		// Sync the form with the restored defaults.
		wisp.value = config.wispServers.join("\n");
		clients.value = config.clients.join(", ");
		output.style.display = "none";
		output.textContent = "";
		playbackSection.reset();
		recommendSection.reset();
		homeSection.reset();
		lyricsSection.reset();
		spicySection.reset();
		restoreSection.reset();
		scrobbleSection.reset();
		cleanupSection.reset();
		showPlaybackFeatures(); // the reset turned playback off, so the playback-dependent sections hide again
		resetNetwork();
		renderSearch();
		notify(t("resetDone"));
	});

	const content = h(
		"div",
		{ class: "ss-settings" },
		...playbackSection.nodes,
		...recommendSection.nodes,
		...homeSection.nodes,
		...lyricsSection.nodes,
		...spicySection.nodes,
		...restoreSection.nodes,
		...scrobbleSection.nodes,
		...cleanupSection.nodes,
		h("label", {}, t("wispLabel")),
		wisp,
		h("label", {}, t("clientsLabel")),
		clients,
		h(
			"div",
			{ class: "ss-buttons" },
			h(
				"button",
				{
					class: "ss-primary",
					onClick: async () => {
						commit(true); // test what is typed in right now
						output.textContent = "";
						await runDiagnostics(log);
					},
				},
				t("test")
			),
			h(
				"button",
				{
					class: "ss-secondary",
					onClick: () => {
						clearAudioCache();
						notify(t("cacheCleared"));
					},
				},
				t("clearCache")
			),
			h("button", { class: "ss-secondary", onClick: () => copyText(buildReport()) }, t("copyLog")),
			resetButton
		),
		output,
		h("small", {}, VERSION)
	);
	Spicetify.PopupModal.display({ title: t("settingsTitle"), content });
}