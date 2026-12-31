// Sections of the settings dialog.

import { syncComments } from "../../comments/card.js";
import { config, saveConfig } from "../../config.js";
import { WISP_SETUP_COMMAND } from "../../constants.js";
import { h } from "../../dom.js";
import { t } from "../../i18n/index.js";
import { openImport } from "../../import/dialog.js";
import { cancelInstallCheck, pendingInstallCheck } from "../../install-check.js";
import { probeLocalWisp } from "../../net/curl.js";
import { cleanupPlaceholders, reportCleanup } from "../../placeholders/cleanup.js";
import { setupPlaceholderFolder } from "../../placeholders/folder.js";
import { closeTrack, persistLastPlayed } from "../../playback/control.js";
import { equalizerConfigChanged } from "../../playback/equalizer.js";
import { prepareRecommendation } from "../../playback/recommend.js";
import { clearLastPlayed } from "../../playback/saved.js";
import { state } from "../../playback/state.js";
import { resetNetwork } from "../../providers/index.js";
import { probePublicPlayback } from "../../providers/youtube/probe.js";
import { validateToken } from "../../scrobble/listenbrainz.js";
import { scrobbleConfigChanged } from "../../scrobble/scrobbler.js";
import { clearSpicyLyrics, syncSpicyLyrics } from "../../lyrics/spicy.js";
import { syncLyrics } from "../../lyrics/view.js";
import { restartVideo } from "../../video/card.js";
import { syncHome } from "../home.js";
import { renderSearch } from "../search/page.js";
import { commandBlock } from "./widgets.js";
import { notify, openExternal } from "../../util.js";

// The "Enable playback" switch and the setup guide of the local Wisp server. The switch shows the saved
// state; turning it on only sticks once playback is known to work: the local Wisp and the public Wisp are
// checked at the same time, and only when neither works the setup guide opens. onChange(enabled) runs after
// the saved state changed, so that the caller can react to it. Returns the elements to show.
export function createPlaybackSection(onChange) {
	const playback = h("input", { type: "checkbox" });
	playback.checked = config.playbackEnabled;
	const playbackSwitch = h("span", { class: "ss-switch" }, playback, h("span", {}));
	const guideStatus = h("div", { class: "ss-guide-status", style: "display:none" });
	const checkButton = h("button", { class: "ss-primary", onClick: () => checkLocalWisp() }, t("guideCheck"));
	// Shown when the folder dialogs could not open by themselves (they need a click) or were cancelled.
	const folderButton = h("button", { class: "ss-primary", style: "display:none;margin-top:8px", onClick: () => runFolderSetup() }, t("guideFolderButton"));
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
		h("div", { class: "ss-desc", style: "white-space:pre-line" }, t("guideFolders")),
		h(
			"div",
			{ class: "ss-buttons" },
			checkButton,
			h(
				"button",
				{
					class: "ss-secondary",
					onClick: () => openExternal("https://github.com/kagamiomochi/Synthesis-Spicetify#enabling-playback"),
				},
				t("guideReadme")
			)
		)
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
	let probeAbort = null;
	// What the status line says in front of the result of the folder setup.
	let okText = t("guideOk");
	// The status line sits outside the guide, so that it is also seen when the guide stays closed.
	function showStatus(text) {
		guideStatus.textContent = text;
		guideStatus.style.display = text ? "" : "none";
	}
	// While the connection is being verified the switch stays off and shows a spinner instead of the knob.
	function setChecking(value) {
		checking = value;
		playbackSwitch.classList.toggle("ss-checking", value);
		checkButton.disabled = value;
	}
	// Drops a running check: its result is ignored and its public Wisp probe stops.
	function cancelCheck() {
		checkToken++;
		probeAbort?.abort();
		probeAbort = null;
		setChecking(false);
	}
	function setPlayback(enabled, { publicPlayback = false } = {}) {
		saveConfig({ playbackEnabled: enabled, publicPlayback: enabled && publicPlayback });
		onChange?.(enabled);
		playback.checked = enabled;
		if (!enabled && state.status !== "idle") closeTrack();
		resetNetwork();
		renderSearch();
		notify(t(!enabled ? "playbackOffToast" : publicPlayback ? "playbackOnPublicToast" : "playbackOnToast"));
	}
	// Both folder dialogs in a row, and what happened as text. Needs the user's click: when the check has run
	// too long after the click, the dialog is refused and folderButton asks for a new one.
	async function runFolderSetup() {
		const token = checkToken;
		folderButton.style.display = "none";
		const result = await setupPlaceholderFolder();
		if (token !== checkToken) return;
		const messages = {
			ready: t("localFilesReady"),
			added: t("localFilesAdded", config.placeholderFolder),
			cancelled: t("localFilesCancelled"),
			needsClick: t("localFilesNeedsClick"),
			failed: t("localFilesFailed"),
			unsupported: t("localFilesUnsupported"),
		};
		showStatus(`${okText} ${messages[result]}`);
		folderButton.style.display = result === "cancelled" || result === "needsClick" ? "" : "none";
	}
	// The switch was turned on. The local Wisp (your own IP, the reliable way) and the public Wisp (YouTube usually
	// rejects it) are checked at once, so that nobody waits for one after the other. The local one wins when both
	// work. When neither does, the setup guide of the local Wisp opens.
	async function enablePlayback() {
		const token = ++checkToken;
		const abort = new AbortController();
		probeAbort = abort;
		guide.style.display = "none";
		folderButton.style.display = "none";
		showStatus(t("playbackChecking"));
		setChecking(true);
		// The switch stays off until the connection is confirmed, so that only the spinner shows. Without this the
		// checked knob keeps its translateX(18px) transform during the check, which pushes the spinner out of the
		// switch and breaks its spin.
		playback.checked = config.playbackEnabled;
		const publicProbe = probePublicPlayback(abort.signal).catch(() => false);
		const localOk = await probeLocalWisp(config.localWisp);
		let mode = localOk ? "local" : "";
		if (!localOk && (await publicProbe)) mode = "public";
		if (token !== checkToken) return; // cancelled meanwhile: the switch or a newer check took over
		probeAbort = null;
		abort.abort(); // stops the public probe when the local Wisp was enough
		setChecking(false);
		if (!mode) {
			showStatus(t("playbackNeedsLocal", config.localWisp));
			guide.style.display = "block";
			playback.checked = config.playbackEnabled;
			return;
		}
		okText = t(mode === "local" ? "guideOk" : "playbackPublicOk");
		showStatus(okText);
		setPlayback(true, { publicPlayback: mode === "public" });
		// Playback needs a folder of placeholder files that Spotify uses as a Local Files source, so set that
		// up as well. Both folder dialogs open here, one after the other.
		await runFolderSetup();
	}
	// The "Check connection" button of the guide: only the local Wisp, the public one has failed already.
	async function checkLocalWisp() {
		cancelInstallCheck();
		const token = ++checkToken;
		okText = t("guideOk");
		showStatus(t("guideChecking"));
		guide.style.display = "block";
		// Do not show the switch as on until the connection is confirmed.
		if (!config.playbackEnabled) playback.checked = false;
		setChecking(true);
		const ok = await probeLocalWisp(config.localWisp);
		if (token !== checkToken) return; // a newer check or the switch took over
		setChecking(false);
		if (ok) {
			showStatus(okText);
			if (!config.playbackEnabled || config.publicPlayback) setPlayback(true);
			await runFolderSetup();
		} else {
			showStatus(t("guideFailed", config.localWisp));
			playback.checked = config.playbackEnabled;
		}
	}

	// The check after installing may switch playback on while the dialog is open.
	pendingInstallCheck()?.then((enabled) => {
		if (!enabled) return;
		playback.checked = true;
		onChange?.(true);
	});

	playback.addEventListener("change", () => {
		cancelInstallCheck();
		if (!playback.checked) {
			cancelCheck();
			guide.style.display = "none";
			showStatus("");
			folderButton.style.display = "none";
			if (config.playbackEnabled) setPlayback(false);
			return;
		}
		if (checking) {
			// Clicked again while verifying: cancel the check and keep the switch off.
			cancelCheck();
			showStatus("");
			playback.checked = config.playbackEnabled;
			return;
		}
		enablePlayback();
	});

	return {
		nodes: [
			h("label", { class: "ss-toggle" }, playbackSwitch, t("playbackLabel")),
			h("div", { class: "ss-desc" }, t("playbackDesc")),
			h("div", {}, guideStatus, folderButton),
			guideToggle,
			guide,
		],
	};
}

// A switch for a boolean setting with its description below. It applies at once: the setting is saved, then
// onChange(checked) runs. `extra` nodes follow the description. `children` are the settings that depend on this
// one: they are indented below it and only shown while it is on. `descKey` is an i18n key or, for a description
// that holds more than plain text (a link, for example), a ready element. Returns the elements to show.
function createToggleSection(key, labelKey, descKey, { onChange, extra = [], children = [] } = {}) {
	const input = h("input", { type: "checkbox" });
	input.checked = config[key];
	// Uses `hidden` rather than style.display, which the playback switch overwrites on the section's nodes.
	const group = children.length ? h("div", { class: "ss-children" }, ...children) : null;
	if (group) group.hidden = !input.checked;
	input.addEventListener("change", () => {
		saveConfig({ [key]: input.checked });
		if (group) group.hidden = !input.checked;
		onChange?.(input.checked);
	});
	return {
		nodes: [
			h("label", { class: "ss-toggle", style: "margin-top:16px" }, h("span", { class: "ss-switch" }, input, h("span", {})), t(labelKey)),
			h("div", { class: "ss-desc" }, typeof descKey === "string" ? t(descKey) : descKey),
			...extra,
			...(group ? [group] : []),
		],
	};
}

// The "Play a recommended track" switch.
export const createRecommendSection = () =>
	createToggleSection("autoRecommend", "autoRecommendLabel", "autoRecommendDesc", {
		// The active track started before the switch was on, so nothing has been looked up for it yet.
		onChange: (on) => on && state.status !== "idle" && state.current && prepareRecommendation(state.current),
	});

// The "Recommendations on the home page" switch.
export const createHomeSection = () => createToggleSection("homeRecommend", "homeLabel", "homeDesc", { onChange: () => syncHome() });

// The "Show lyrics" switch, with the Spicy Lyrics one below it.
export const createLyricsSection = () =>
	createToggleSection("lyricsEnabled", "lyricsLabel", "lyricsDesc", {
		onChange: (on) => {
			if (config.spicyLyrics) on ? syncSpicyLyrics() : void clearSpicyLyrics();
			syncLyrics();
		},
		children: createSpicySection().nodes,
	});

// The "Follow Spotify's equalizer" switch.
export const createEqualizerSection = () =>
	createToggleSection("equalizerEnabled", "equalizerLabel", "equalizerDesc", { onChange: () => equalizerConfigChanged() });

// The "Show comments" switch.
export const createCommentsSection = () =>
	createToggleSection("commentsEnabled", "commentsLabel", "commentsDesc", {
		// The card of the track that is playing appears or disappears right away.
		onChange: () => syncComments(state.status !== "idle" ? state.current : null),
	});

// The "Show videos" switch, with the one that also converts niconico's videos below it.
export function createVideoSection() {
	const convert = createToggleSection("videoTranscode", "videoTranscodeLabel", "videoTranscodeDesc", { onChange: () => restartVideo() });
	return createToggleSection("videoEnabled", "videoLabel", "videoDesc", { onChange: () => restartVideo(), children: convert.nodes });
}

// The "Show the lyrics in Spicy Lyrics" switch: turning it off also takes the lyrics back out of Spicy Lyrics.
const createSpicySection = () =>
	createToggleSection("spicyLyrics", "spicyLabel", "spicyDesc", {
		onChange: (on) => (on ? syncSpicyLyrics() : void clearSpicyLyrics()),
	});

// The "Restore the last track" switch: turning it off also deletes the saved track.
export const createRestoreSection = () =>
	createToggleSection("restoreOnStart", "restoreLabel", "restoreDesc", {
		// A track that is active right now is remembered from here on.
		onChange: (on) => (on ? persistLastPlayed() : clearLastPlayed()),
	});

// The "Scrobble to ListenBrainz" switch. Below it: the token field, a button that checks the token, and the
// switch for Spotify's own songs.
// The description mentions the settings page of ListenBrainz; that mention opens the page when clicked.
const TOKEN_PAGE_TEXT = "listenbrainz.org/settings";
function scrobbleDescWithLink() {
	const mention = () => h("button", { class: "ss-link", onClick: () => openExternal(`https://${TOKEN_PAGE_TEXT}`) }, TOKEN_PAGE_TEXT);
	const [first, ...rest] = t("scrobbleDesc").split(TOKEN_PAGE_TEXT);
	return h("span", {}, first, ...rest.flatMap((tail) => [mention(), tail]));
}
export function createScrobbleSection() {
	const token = h("input", { type: "password", autocomplete: "off", spellcheck: "false", placeholder: t("scrobbleTokenPlaceholder") });
	token.value = config.listenbrainzToken;
	const status = h("div", { class: "ss-desc" });
	const saveToken = () => {
		const value = token.value.trim();
		if (value === config.listenbrainzToken) return value;
		saveConfig({ listenbrainzToken: value });
		scrobbleConfigChanged();
		return value;
	};
	token.addEventListener("change", saveToken);
	const button = h(
		"button",
		{
			class: "ss-secondary",
			onClick: async () => {
				const value = saveToken();
				if (!value) {
					status.textContent = t("scrobbleNeedToken");
					return;
				}
				button.disabled = true;
				status.textContent = t("scrobbleChecking");
				try {
					const result = await validateToken(value);
					status.textContent = result.valid ? t("scrobbleOk", result.userName) : t("scrobbleInvalid");
				} catch (error) {
					status.textContent = t("scrobbleFailed", error?.message || error);
				} finally {
					button.disabled = false;
				}
			},
		},
		t("scrobbleTest")
	);
	const spotify = createToggleSection("scrobbleSpotify", "scrobbleSpotifyLabel", "scrobbleSpotifyDesc", { onChange: () => scrobbleConfigChanged() });
	return createToggleSection("scrobbleEnabled", "scrobbleLabel", scrobbleDescWithLink(), {
		onChange: (on) => {
			scrobbleConfigChanged();
			status.textContent = on && !config.listenbrainzToken ? t("scrobbleNeedToken") : "";
		},
		children: [h("label", { style: "margin-top:12px" }, t("scrobbleTokenLabel")), token, h("div", { class: "ss-buttons" }, button), status, ...spotify.nodes],
	});
}

// The "Tidy up placeholders" switch and a button that runs the cleanup now.
export function createCleanupSection() {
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
	return createToggleSection("autoCleanup", "cleanupLabel", "cleanupDesc", { extra: [button] });
}

// Opens the dialog for tracks a playlist transfer could not find (it takes the place of the settings dialog).
export function createImportSection() {
	const button = h("button", { class: "ss-secondary", style: "margin-top:12px", onClick: (event) => {
		// PopupModal.display() reuses the modal. Without this the click reaches the old overlay, which then
		// sees a target outside the new dialog and closes it at once.
		event.stopPropagation();
		openImport();
	} }, t("importTitle"));
	return { nodes: [h("div", {}, button)] };
}
