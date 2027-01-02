// Player bar takeover.
//
// While a non-Spotify track is active, Spotify's own player bar shows and controls it:
// the now playing widget, the progress bar and the play/pause, previous and next buttons.
// Spotify's React nodes are never modified: our elements are appended next to them and
// the originals are only hidden with CSS, so a re-render of Spotify cannot break anything.

import { NOW_PLAYING_SELECTOR } from "../spotify-ui.js";
import { LOADING_PERCENT_DELAY_MS } from "../constants.js";
import { h, setText } from "../dom.js";
import { t } from "../i18n/index.js";
import { ICONS } from "../icons.js";
import { setCover } from "../images.js";
import { syncSpicyLyrics } from "../lyrics/spicy.js";
import { syncComments } from "../comments/card.js";
import { syncLyrics } from "../lyrics/view.js";
import { syncMediaSession } from "../playback/media-session.js";
import { openPlaylistPicker } from "../placeholders/picker.js";
import { state } from "../playback/state.js";
import { openInBrowser, providers } from "../providers/index.js";
import { logWarn } from "../log.js";

// Called on every state change: keeps the Media Session and Spotify's player bar in sync with the active track.
export function syncPlayerUi() {
	syncMediaSession();
	syncTakeover();
	syncLyrics();
	syncComments(isTrackActive() ? state.current : null);
	syncSpicyLyrics();
}


const takeover = { active: false, ui: null, widget: null, warned: false };

export const isTrackActive = () => Boolean(state.current) && state.status !== "idle";

function ensureTakeoverUi() {
	if (takeover.ui) return takeover.ui;
	const cover = h("img", { class: "ss-np-cover", alt: "" });
	const title = h("button", {
		class: "ss-np-title",
		title: t("openBrowser"),
		onClick: () => state.current && openInBrowser(state.current),
	});
	const sub = h("div", { class: "ss-np-sub" });
	// The "+" next to the title, like Spotify's own add button (which is hidden with the rest of its widget):
	// a non-Spotify track cannot be liked, so it is saved to a playlist through the same picker as the search rows.
	const add = h("button", {
		class: "ss-btn ss-add ss-np-add",
		title: t("saveToPlaylist"),
		"aria-label": t("saveToPlaylist"),
		"aria-haspopup": "menu",
		"aria-expanded": "false",
		html: ICONS.addCircle,
		onClick: (event) => state.current && openPlaylistPicker(state.current, event.currentTarget)
	});
	const np = h("div", { class: "ss-own ss-np" }, cover, h("div", { class: "ss-np-text" }, title, sub), add);
	takeover.ui = { np, cover, title, sub, lastCoverUrl: "" };
	return takeover.ui;
}

// Cached lookup: syncPlayerUi() runs often while a track is loading.
function lookupHosts() {
	if (!takeover.widget?.isConnected) takeover.widget = document.querySelector(NOW_PLAYING_SELECTOR);
}

function mountInto(host, own) {
	host.dataset.ssHost = "1";
	if (own.parentElement !== host) host.append(own);
}

// Returns true while Spotify's now playing widget is showing the active non-Spotify track.
// Only the widget is replaced. The progress bar and the buttons of the player bar stay Spotify's own,
// because Spotify is the clock of the track (see syncSlave).
export function syncTakeover() {
	if (!isTrackActive()) {
		if (takeover.active) {
			takeover.active = false;
			document.body.classList.remove("ss-takeover");
		}
		return false;
	}
	lookupHosts();
	const { widget } = takeover;
	if (!widget) {
		takeover.active = false;
		document.body.classList.remove("ss-takeover");
		// Warn once per missing period, so a changed Spotify layout does not fail silently.
		if (!takeover.warned) {
			takeover.warned = true;
			logWarn("now playing widget not found, the track is not shown in the player bar", NOW_PLAYING_SELECTOR);
		}
		return false;
	}
	takeover.warned = false;

	const ui = ensureTakeoverUi();
	mountInto(widget, ui.np);

	const track = state.current;
	const providerLabel = providers[track.provider]?.label;
	const artists = [track.artists.join(", "), providerLabel].filter(Boolean).join(" \u00b7 ");
	setText(ui.title, track.title);
	// Show the loading percentage only when loading has taken longer than the delay.
	const showProgress = state.status === "loading" && performance.now() - state.loadStartedAt >= LOADING_PERCENT_DELAY_MS;
	setText(ui.sub, showProgress ? `${t("loading", state.progress)}  -  ${artists}` : artists);
	setCover(ui, track.thumbnail);

	document.body.classList.add("ss-takeover");
	takeover.active = true;
	return true;
}