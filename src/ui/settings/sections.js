// Sections of the settings dialog.

import { config, saveConfig } from "../../config.js";
import { WISP_SETUP_COMMAND } from "../../constants.js";
import { h } from "../../dom.js";
import { t } from "../../i18n/index.js";
import { probeLocalWisp } from "../../net/curl.js";
import { cleanupPlaceholders, reportCleanup } from "../../placeholders/cleanup.js";
import { setupLocalFiles } from "../../placeholders/folder.js";
import { closeTrack, persistLastPlayed } from "../../playback/control.js";
import { prepareRecommendation } from "../../playback/recommend.js";
import { clearLastPlayed } from "../../playback/saved.js";
import { state } from "../../playback/state.js";
import { resetNetwork } from "../../providers/index.js";
import { renderSearch } from "../search/page.js";
import { commandBlock } from "./widgets.js";
import { notify } from "../../util.js";

// The "Enable playback" switch and the setup guide of the local Wisp server. The switch shows the saved
// state; turning it on only sticks once the local Wisp answers. Returns the elements to show, and reset()
// which cancels a running check, hides the guide and shows the saved state again.
export function createPlaybackSection() {
	const playback = h("input", { type: "checkbox" });
	playback.checked = config.playbackEnabled;
	const playbackSwitch = h("span", { class: "ss-switch" }, playback, h("span", {}));
	const guideStatus = h("div", { class: "ss-guide-status" });
	const checkButton = h("button", { class: "ss-primary", onClick: () => checkLocalWisp() }, t("guideCheck"));
	const guide = h(
		"div",
		{ class: "ss-guide", style: "display:none" },
		h("strong", {}, t("guideTitle")),
		h("div", { class: "ss-desc" }, t("guideIntro", config.localWisp)),
		h(
			"ol",
			{},
			h("li", {}, t("guideStep1")),
			h(
				"li",
				{},
				t("guideStep2"),
				commandBlock(null, WISP_SETUP_COMMAND)
			),
			h("li", {}, t("guideStep3"))
		),
		h(
			"div",
			{ class: "ss-buttons" },
			checkButton,
			h(
				"button",
				{
					class: "ss-secondary",
					onClick: () => window.open("https://github.com/kagamiomochi/Synthesis-Spicetify#enabling-playback", "_blank", "noopener,noreferrer"),
				},
				t("guideReadme")
			)
		),
		guideStatus
	);
	const guideToggle = h(
		"button",
		{
			class: "ss-link",
			style: "margin-top:6px",
			onClick: () => {
				guide.style.display = guide.style.display === "none" ? "block" : "none";
			},
		},
		t("showGuide")
	);

	let checkToken = 0;
	let checking = false;
	// While the connection is being verified the switch stays off and shows a spinner instead of the knob.
	function setChecking(value) {
		checking = value;
		playbackSwitch.classList.toggle("ss-checking", value);
		checkButton.disabled = value;
	}
	function setPlayback(enabled) {
		saveConfig({ playbackEnabled: enabled, publicPlayback: false });
		playback.checked = enabled;
		if (!enabled && state.status !== "idle") closeTrack();
		resetNetwork();
		renderSearch();
		notify(t(enabled ? "playbackOnToast" : "playbackOffToast"));
	}
	async function checkLocalWisp() {
		const token = ++checkToken;
		guideStatus.textContent = t("guideChecking");
		guide.style.display = "block";
		// Do not show the switch as on until the connection is confirmed.
		if (!config.playbackEnabled) playback.checked = false;
		setChecking(true);
		const ok = await probeLocalWisp(config.localWisp);
		if (token !== checkToken) return; // a newer check or the switch took over
		setChecking(false);
		if (ok) {
			guideStatus.textContent = t("guideOk");
			if (!config.playbackEnabled || config.publicPlayback) setPlayback(true);
			// Playback needs Spotify's Local Files for the placeholders, so set that up as well.
			const result = await setupLocalFiles();
			if (token !== checkToken) return;
			const messages = {
				ready: t("localFilesReady"),
				added: t("localFilesAdded", config.placeholderFolder),
				cancelled: t("localFilesCancelled"),
				failed: t("localFilesFailed"),
				unsupported: t("localFilesUnsupported"),
			};
			guideStatus.textContent = `${t("guideOk")} ${messages[result]}`;
		} else {
			guideStatus.textContent = t("guideFailed", config.localWisp);
			playback.checked = config.playbackEnabled;
		}
	}

	playback.addEventListener("change", () => {
		if (!playback.checked) {
			checkToken++;
			setChecking(false);
			guide.style.display = "none";
			guideStatus.textContent = "";
			if (config.playbackEnabled) setPlayback(false);
			return;
		}
		if (checking) {
			// Clicked again while verifying: cancel the check and keep the switch off.
			checkToken++;
			setChecking(false);
			guideStatus.textContent = "";
			playback.checked = config.playbackEnabled;
			return;
		}
		checkLocalWisp();
	});

	return {
		nodes: [h("label", { class: "ss-toggle" }, playbackSwitch, t("playbackLabel")), h("div", { class: "ss-desc" }, t("playbackDesc")), guideToggle, guide],
		reset() {
			checkToken++;
			setChecking(false);
			guide.style.display = "none";
			guideStatus.textContent = "";
			playback.checked = config.playbackEnabled;
		},
	};
}

// The "Play a recommended track" switch. It applies at once. Returns the elements to show, and reset() which
// shows the saved state again.
export function createRecommendSection() {
	const input = h("input", { type: "checkbox" });
	input.checked = config.autoRecommend;
	input.addEventListener("change", () => {
		saveConfig({ autoRecommend: input.checked });
		// The active track started before the switch was on, so nothing has been looked up for it yet.
		if (input.checked && state.status !== "idle" && state.current) prepareRecommendation(state.current);
	});
	return {
		nodes: [
			h("label", { class: "ss-toggle", style: "margin-top:16px" }, h("span", { class: "ss-switch" }, input, h("span", {})), t("autoRecommendLabel")),
			h("div", { class: "ss-desc" }, t("autoRecommendDesc")),
		],
		reset() {
			input.checked = config.autoRecommend;
		},
	};
}

// The "Restore the last track" switch. It applies at once: turning it off also deletes the saved track.
export function createRestoreSection() {
	const input = h("input", { type: "checkbox" });
	input.checked = config.restoreOnStart;
	input.addEventListener("change", () => {
		saveConfig({ restoreOnStart: input.checked });
		if (input.checked) persistLastPlayed(); // a track that is active right now is remembered from here on
		else clearLastPlayed();
	});
	return {
		nodes: [
			h("label", { class: "ss-toggle", style: "margin-top:16px" }, h("span", { class: "ss-switch" }, input, h("span", {})), t("restoreLabel")),
			h("div", { class: "ss-desc" }, t("restoreDesc")),
		],
		reset() {
			input.checked = config.restoreOnStart;
		},
	};
}

// The "Tidy up placeholders" switch (applies at once) and a button that runs the cleanup now.
export function createCleanupSection() {
	const input = h("input", { type: "checkbox" });
	input.checked = config.autoCleanup;
	input.addEventListener("change", () => saveConfig({ autoCleanup: input.checked }));
	const button = h(
		"button",
		{
			class: "ss-secondary",
			style: "margin-top:8px",
			// Made from a click, so the folder permission prompt is allowed here
			onClick: async () => {
				button.disabled = true;
				try {
					reportCleanup(await cleanupPlaceholders({ interactive: true }), true);
				} finally {
					button.disabled = false;
				}
			},
		},
		t("cleanupNow")
	);
	return {
		nodes: [
			h("label", { class: "ss-toggle", style: "margin-top:16px" }, h("span", { class: "ss-switch" }, input, h("span", {})), t("cleanupLabel")),
			h("div", { class: "ss-desc" }, t("cleanupDesc")),
			button,
		],
		reset() {
			input.checked = config.autoCleanup;
		},
	};
}