// The settings dialog.

import { config, saveConfig } from "../../config.js";
import { VERSION } from "../../constants.js";
import { runDiagnostics } from "../../diagnostics.js";
import { h } from "../../dom.js";
import { t } from "../../i18n/index.js";
import { clearSpicyLyrics } from "../../lyrics/spicy.js";
import { clearAudioCache } from "../../playback/audio-cache.js";
import { closeTrack } from "../../playback/control.js";
import { deleteHandleDb } from "../../placeholders/folder.js";
import { state } from "../../playback/state.js";
import { resetNetwork } from "../../providers/index.js";
import { wipeLocalStorage } from "../../reset.js";
import { buildReport, buildTestReport } from "../../report.js";
import { createCleanupSection, createCommentsSection, createEqualizerSection, createHomeSection, createImportSection, createLyricsSection, createPlaybackSection, createRecommendSection, createRestoreSection, createScrobbleSection, createVideoSection } from "./sections.js";
import { createConfirmButton } from "./widgets.js";
import { copyText, notify, sleep } from "../../util.js";

export function openSettings() {
	const wisp = h("textarea", { rows: "3" });
	wisp.value = config.wispServers.join("\n");
	const output = h("pre", { style: "display:none" });
	const log = (line) => {
		output.style.display = "block";
		output.textContent += `${line}\n`;
		output.scrollTop = output.scrollHeight;
	};
	// Shown once the test has started, so the lines of a test that hangs can be copied too.
	let testRunning = false;
	const copyTestButton = h(
		"button",
		{
			class: "ss-secondary",
			style: "display:none",
			onClick: () => copyText(buildTestReport(testRunning ? `${output.textContent}(still running)` : output.textContent)),
		},
		t("copyTest")
	);
	const parseList = (text, separator) => text.split(separator).map((item) => item.trim()).filter(Boolean);
	const sameList = (a, b) => a.length === b.length && a.every((item, i) => item === b[i]);
	// Settings apply as soon as they are edited. A field that is empty or invalid is left alone (the saved value
	// stays in effect) and is put back to the saved value when the field loses focus.
	let commitTimer = null;
	function commit(final = false) {
		clearTimeout(commitTimer);
		const wispList = parseList(wisp.value, "\n");
		const badWisp = wispList.filter((url) => !/^wss?:\/\/\S+$/.test(url));
		const patch = {};
		if (wispList.length && !badWisp.length && !sameList(wispList, config.wispServers)) patch.wispServers = wispList;
		if (final) {
			if (badWisp.length) notify(t("wispInvalid", badWisp.join(", ")), true);
			if (!wispList.length || badWisp.length) wisp.value = config.wispServers.join("\n");
		}
		if (!Object.keys(patch).length) return;
		saveConfig(patch);
		// The Wisp list changes the connection.
		if (patch.wispServers) resetNetwork();
	}
	const scheduleCommit = () => {
		clearTimeout(commitTimer);
		commitTimer = setTimeout(commit, 600);
	};
	wisp.addEventListener("input", scheduleCommit);
	wisp.addEventListener("change", () => commit(true));

	// The sections that only make sense while playback is enabled: the features built on the tracks played
	// with Synthesis, and scrobbling, which is mainly about those tracks. They are hidden while it is off.
	const recommendSection = createRecommendSection();
	const homeSection = createHomeSection();
	const equalizerSection = createEqualizerSection();
	const lyricsSection = createLyricsSection();
	const commentsSection = createCommentsSection();
	const videoSection = createVideoSection();
	const restoreSection = createRestoreSection();
	const scrobbleSection = createScrobbleSection();
	const cleanupSection = createCleanupSection();
	const importSection = createImportSection();
	const playbackFeatures = [recommendSection, homeSection, equalizerSection, lyricsSection, commentsSection, videoSection, restoreSection, scrobbleSection, cleanupSection, importSection];
	function showPlaybackFeatures() {
		for (const section of playbackFeatures) {
			for (const node of section.nodes) node.style.display = config.playbackEnabled ? "" : "none";
		}
	}
	const playbackSection = createPlaybackSection(showPlaybackFeatures);
	showPlaybackFeatures();
	// Brings the extension back to the state right after it was installed: everything it stored is erased, and the
	// page is reloaded so that nothing it still holds in memory (caches, timers, the in-memory settings) survives.
	const resetButton = createConfirmButton(t("resetSettings"), t("resetConfirm"), async () => {
		// What lives outside localStorage goes first. Spicy Lyrics' database is another extension's: only the
		// entries made here are removed. Neither step may hold the reset up for long.
		await Promise.race([clearSpicyLyrics(), sleep(3000)]);
		await Promise.race([deleteHandleDb(), sleep(3000)]);
		// Nothing below may wait: the player timers and the unload handler write the last track back as long as
		// a track is active, so it is closed right before the wipe, and the reload follows at once.
		if (state.status !== "idle") closeTrack();
		wipeLocalStorage();
		notify(t("resetDone"));
		location.reload();
	});

	const content = h(
		"div",
		{ class: "ss-settings" },
		...playbackSection.nodes,
		...recommendSection.nodes,
		...homeSection.nodes,
		...equalizerSection.nodes,
		...lyricsSection.nodes,
		...commentsSection.nodes,
		...videoSection.nodes,
		...restoreSection.nodes,
		...scrobbleSection.nodes,
		...cleanupSection.nodes,
		...importSection.nodes,
		h("label", {}, t("wispLabel")),
		wisp,
		h(
			"div",
			{ class: "ss-buttons" },
			h(
				"button",
				{
					class: "ss-secondary",
					onClick: async (event) => {
						const button = event.currentTarget;
						commit(true); // test what is typed in right now
						output.textContent = "";
						// A second run would mix its lines into this one.
						button.disabled = true;
						testRunning = true;
						copyTestButton.style.display = "";
						try {
							await runDiagnostics(log);
						} finally {
							testRunning = false;
							button.disabled = false;
						}
					},
				},
				t("test")
			),
			copyTestButton,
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
	Spicetify.PopupModal.display({ title: t("settingsTitle"), content, isLarge: true });
}