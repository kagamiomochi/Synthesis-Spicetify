// Player bar takeover.
//
// While a non-Spotify track is active, Spotify's own player bar shows and controls it:
// the now playing widget, the progress bar and the play/pause, previous and next buttons.
// Spotify's React nodes are never modified: our elements are appended next to them and
// the originals are only hidden with CSS, so a re-render of Spotify cannot break anything.

import { h, setText } from "../dom.js";
import { t } from "../i18n/index.js";
import { setCover } from "../images.js";
import { syncMediaSession } from "../playback/media-session.js";
import { state } from "../playback/state.js";
import { openInBrowser, providers } from "../providers/index.js";

// Called on every state change: keeps the Media Session and Spotify's player bar in sync with the active track.
export function syncPlayerUi() {
	syncMediaSession();
	syncTakeover();
}

const PLAYBAR = {
	// "-v2" is what current Spotify builds use; the plain name is kept for older builds.
	widget: '[data-testid="now-playing-widget-v2"], [data-testid="now-playing-widget"]',
};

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
	const np = h("div", { class: "ss-own ss-np" }, cover, h("div", { class: "ss-np-text" }, title, sub));
	takeover.ui = { np, cover, title, sub, lastCoverUrl: "" };
	return takeover.ui;
}

// Cached lookup: syncPlayerUi() runs often while a track is loading.
function lookupHosts() {
	if (!takeover.widget?.isConnected) takeover.widget = document.querySelector(PLAYBAR.widget);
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
			console.warn("[Synthesis Spicetify] now playing widget not found, the track is not shown in the player bar", PLAYBAR.widget);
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
	setText(ui.sub, state.status === "loading" ? `${t("loading", state.progress)}  -  ${artists}` : artists);
	setCover(ui, track.thumbnail);

	document.body.classList.add("ss-takeover");
	takeover.active = true;
	return true;
}