// The lyrics view. While a Synthesis track is active, the lyrics of the track (from LRCLIB) are shown in a card in
// Spotify's Now Playing panel (lyrics/card.js), where Spotify shows its own lyrics. The button in Spotify's player
// bar opens that panel; the card's expand button (and the button, when the panel cannot show the card) opens this
// view, an overlay on top of the main view. Synced lyrics follow the audio, and a click on a line seeks to it
// (Spotify is the clock of the track, so the seek goes to Spotify).
//
// The lyrics are looked up as soon as a track starts, so that the button can show whether there are any: it is
// greyed out while they are being looked up and when none were found. The lookup is the same one the view uses
// (loadLyrics keeps the result in memory), so opening the view does not search a second time.

import { config } from "../config.js";
import { h, setText, svg } from "../dom.js";
import { t } from "../i18n/index.js";
import { ICONS } from "../icons.js";
import { accentColor } from "../placeholders/accent.js";
import { trackKey } from "../playback/audio-cache.js";
import { seekSpotify } from "../playback/control.js";
import { runtime, state } from "../playback/state.js";
import { initCard, isCardShown, isPanelOpen, revealCard, syncCard } from "./card.js";
import { onSpicyLyricsChange, spicyHasLyrics } from "./spicy.js";
import { lineIndexAt } from "./lrc.js";
import { loadWordLines } from "./lyricsfile.js";
import { loadLyrics } from "./lrclib.js";
import { sourceLink } from "./source.js";
import { paintWords, WORD_LEAD_SECONDS, wordElements } from "./words.js";
import { logWarn } from "../log.js";

const LEAD_SECONDS = 0.15; // a line lights up a little early, so that it is already there when it is sung
const MANUAL_SCROLL_HOLD_MS = 3000; // after the user scrolls by hand, the view does not scroll by itself for this long
const MAIN_VIEW_SELECTOR = ".Root__main-view";
const NPV_BUTTON_SELECTOR = '[data-testid="control-button-npv"]'; // Spotify's button that toggles the Now Playing panel
const PANEL_WAIT_MS = 1000; // how long the panel gets to show the card after it was opened, before the full view opens instead
// The microphone icon of Spotify's own lyrics button.
const LYRICS_ICON = svg(
	"M13.426 2.574a2.831 2.831 0 00-4.797 1.55l3.247 3.247a2.831 2.831 0 001.55-4.797zM10.5 8.118l-2.619-2.62A63303.13 63303.13 0 004.74 9.075L2.065 12.12a1.287 1.287 0 001.816 1.816l3.06-2.688 3.56-3.129zM7.12 4.094a4.331 4.331 0 114.786 4.786l-3.974 3.493-3.06 2.689a2.787 2.787 0 01-3.933-3.933l2.676-3.045 3.505-3.99z",
);

const view = {
	button: null, // the lyrics button of the player bar
	root: null, // the overlay
	parts: null, // { title, sub, body, lines, foot }
	open: false,
	key: null, // track key the view shows
	token: 0, // every lookup takes a new one, which drops the answer of an older lookup
	lines: null, // synced lines of the shown track, or null
	lineEls: [],
	wordEls: [], // per line: the word elements, or an empty list
	active: -1,
	frame: 0,
	userScrollAt: 0,
	resizeObserver: null,
};

// Whether the track has lyrics, as far as the button knows: "loading" | "found" | "none" | "failed" (LRCLIB could
// not be reached). Only "found" is drawn as usable; the others are greyed out.
const avail = { key: null, status: "loading", started: false };

const resultStatus = (result) => (result.kind === "synced" || result.kind === "plain" ? "found" : "none");

const trackAvailable = () => config.lyricsEnabled && Boolean(state.current) && state.status !== "idle";

// ---- The button ----
// Spicetify.Playbar.Button needs ".main-nowPlayingBar-extraControls", which newer Spotify versions do not have (it
// then adds nothing and says nothing). So the button is made here and put next to a control of the player bar that
// is found by its data-testid, taking over that control's classes so that it looks like the others. When none of
// them exists, it floats above the player bar instead of not showing at all.

const ANCHOR_SELECTORS = ['[data-testid="lyrics-button"]', '[data-testid="control-button-npv"]', '[data-testid="control-button-queue"]', '[data-testid="volume-bar-toggle-mute-button"]'];

function ensureButton() {
	if (view.button) return view.button;
	view.button = h("button", { class: "ss-lyrics-btn", title: t("lyricsButton"), "aria-label": t("lyricsButton"), onClick: () => onButtonClick(), html: LYRICS_ICON });
	return view.button;
}

// Puts the button in the player bar (again: Spotify's re-renders may drop it) and shows or hides it.
function mountButton(shown) {
	const button = ensureButton();
	button.hidden = !shown;
	if (!shown) return;
	const anchor = ANCHOR_SELECTORS.map((selector) => document.querySelector(selector)).find((el) => el?.parentElement);
	const floating = !anchor;
	button.classList.toggle("ss-lyrics-fab", floating);
	if (floating) {
		if (button.parentElement !== document.body) document.body.append(button);
	} else {
		button.className = `${anchor.className} ss-lyrics-btn${view.open ? " ss-lyrics-btn-on" : ""}`;
		if (button.nextElementSibling !== anchor || button.parentElement !== anchor.parentElement) anchor.before(button);
	}
	paintButton();
}

// Greys the button out unless lyrics were found. Run after every change of the class list above, which is rebuilt
// from the anchor's classes.
function paintButton() {
	const button = view.button;
	if (!button) return;
	button.classList.toggle("ss-lyrics-btn-off", avail.status !== "found");
	button.classList.toggle("ss-lyrics-btn-none", avail.status === "none");
	const label = avail.status === "none" ? t("lyricsNone") : t("lyricsButton");
	button.title = label;
	button.setAttribute("aria-label", label);
	if (avail.status === "none") button.setAttribute("aria-disabled", "true");
	else button.removeAttribute("aria-disabled");
}

function onButtonClick() {
	// An open view is closed first. A track without lyrics has nothing to open.
	if (view.open) return closeLyrics();
	if (avail.status === "none") return;
	// While the lookup is running or after it failed the view opens, because it shows the progress or the error with a retry.
	if (avail.status !== "found") return openLyrics();
	// Spicy Lyrics shows this song, so the panel has no card for it: the full view is what there is to open.
	if (spicyHasLyrics(state.placeholderUri)) return openLyrics();
	showInPanel();
}

// Shows the lyrics in the Now Playing panel: the card is there when the panel is open, otherwise the panel is opened
// with Spotify's own button (which toggles, so it is only pressed while the panel is closed). When no card turns up
// (Spotify's layout changed, the button is missing), the full view opens, so that the button never does nothing.
function showInPanel() {
	if (isCardShown()) return revealCard();
	const toggle = isPanelOpen() ? null : document.querySelector(NPV_BUTTON_SELECTOR);
	if (!toggle) return openLyrics();
	toggle.click();
	setTimeout(() => {
		if (!isCardShown()) openLyrics();
	}, PANEL_WAIT_MS);
}

function setAvailability(key, status) {
	if (avail.key !== key) return; // the track has changed since
	avail.status = status;
	paintButton();
	syncLyricsCard(); // the lookup ends after the last state change, so nothing else would bring the card up
}

// The card is there for the active track while its lyrics are known to exist, like Spotify's own. Not when Spicy
// Lyrics shows them already (see lyrics/spicy.js).
function syncLyricsCard() {
	const track = trackAvailable() ? state.current : null;
	syncCard(track && avail.status === "found" && avail.key === trackKey(track) && !spicyHasLyrics(state.placeholderUri) ? track : null);
}

// Looks the lyrics of the active track up once per track. Without a known length the lookup waits until the audio
// has loaded, because the length is what tells the lyrics of this version from those of another.
function checkAvailability(track) {
	const key = trackKey(track);
	if (avail.key !== key) {
		avail.key = key;
		avail.status = "loading";
		avail.started = false;
		paintButton();
	}
	if (avail.started) return;
	if (!(track.durationMs > 0) && state.status === "loading") return;
	avail.started = true;
	loadLyrics(track)
		.then((result) => setAvailability(key, resultStatus(result)))
		.catch((error) => {
			logWarn("lyrics lookup failed", error);
			setAvailability(key, "failed");
		});
}

function setButtonActive(active) {
	view.button?.classList.toggle("ss-lyrics-btn-on", active);
}

// ---- The overlay ----

function ensureRoot() {
	if (view.root) return;
	const title = h("div", { class: "ss-lyrics-title" });
	const sub = h("div", { class: "ss-lyrics-sub" });
	const lines = h("div", { class: "ss-lyrics-lines" });
	const body = h("div", { class: "ss-lyrics-body" }, lines);
	const foot = h("div", { class: "ss-lyrics-foot" });
	const close = h("button", { class: "ss-btn ss-lyrics-close", title: t("lyricsClose"), "aria-label": t("lyricsClose"), onClick: () => closeLyrics(), html: ICONS.close });
	view.root = h("div", { class: "ss-lyrics", hidden: true }, h("div", { class: "ss-lyrics-head" }, h("div", { class: "ss-lyrics-meta" }, title, sub), close), body, foot);
	view.parts = { title, sub, body, lines, foot };
	// A manual scroll holds the automatic one for a moment, so that the view does not fight the user's hand.
	for (const name of ["wheel", "touchmove", "pointerdown"]) {
		body.addEventListener(name, () => (view.userScrollAt = performance.now()), { passive: true });
	}
	document.body.append(view.root);
}

// The overlay is fixed over the main view (not over the sidebar and the player bar), so it follows that view's box.
function placeRoot() {
	const box = document.querySelector(MAIN_VIEW_SELECTOR)?.getBoundingClientRect();
	const usable = box && box.width > 0 && box.height > 0;
	Object.assign(view.root.style, usable ? { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` } : { left: "0", top: "0", width: "100%", height: "100%" });
}

function setBackground(url, token) {
	view.root.style.removeProperty("--ss-lyrics-accent");
	accentColor(url).then((rgb) => {
		if (rgb && token === view.token && view.root) view.root.style.setProperty("--ss-lyrics-accent", `rgb(${rgb.join(", ")})`);
	});
}

function showMessage(text, retry) {
	const { lines, foot } = view.parts;
	view.lines = null;
	view.lineEls = [];
	view.wordEls = [];
	view.active = -1;
	lines.replaceChildren(h("div", { class: "ss-lyrics-status" }, text, retry ? h("button", { class: "ss-link", onClick: retry }, t("retry")) : null));
	foot.replaceChildren();
}

// Draws synced lines; a line with word timing gets one element per word.
function drawSynced(synced) {
	view.lines = synced;
	view.active = -1;
	view.wordEls = synced.map(wordElements);
	view.lineEls = synced.map((line, i) => {
		const content = view.wordEls[i].length ? view.wordEls[i] : [line.text || "\u266a"];
		return h("p", { class: line.text ? "ss-lyric" : "ss-lyric ss-lyric-gap", onClick: () => seekSpotify(line.time) }, ...content);
	});
	view.parts.lines.replaceChildren(...view.lineEls);
}

// Line-synced lyrics are on screen already; word timing replaces them once it is parsed.
async function upgradeToWords(result, token) {
	try {
		const words = await loadWordLines(result);
		if (words && token === view.token && view.open) drawSynced(words);
	} catch (error) {
		logWarn("could not read the word-synced lyrics", error);
	}
}

function showResult(result) {
	const { lines, body, foot } = view.parts;
	view.lines = null;
	view.lineEls = [];
	view.wordEls = [];
	view.active = -1;
	body.scrollTop = 0;
	if (result.kind === "synced") {
		drawSynced(result.lines);
		upgradeToWords(result, view.token);
	} else if (result.kind === "plain") {
		lines.replaceChildren(...result.text.split(/\r?\n/).map((text) => h("p", { class: text.trim() ? "ss-lyric ss-lyric-plain" : "ss-lyric-space" }, text)));
		foot.append(`${t("lyricsPlainNote")} `);
	} else {
		showMessage(t(result.kind === "instrumental" ? "lyricsInstrumental" : "lyricsNone"));
	}
	const link = sourceLink(result);
	if (link) foot.append(link);
}

async function showTrack(track) {
	const token = ++view.token;
	view.key = trackKey(track);
	setText(view.parts.title, track.title);
	setText(view.parts.sub, (track.artists || []).join(", "));
	setBackground(track.thumbnail, token);
	showMessage(t("lyricsLoading"));
	try {
		const result = await loadLyrics(track);
		setAvailability(trackKey(track), resultStatus(result));
		if (token === view.token) showResult(result);
	} catch (error) {
		if (token !== view.token) return;
		logWarn("lyrics lookup failed", error);
		showMessage(t("lyricsFailed", error?.message || error), () => showTrack(track));
	}
}

// ---- Following the audio ----

function setActive(index) {
	const els = view.lineEls;
	els.forEach((el, i) => {
		el.classList.toggle("ss-lyric-active", i === index);
		el.classList.toggle("ss-lyric-past", i < index);
	});
	view.active = index;
	const el = els[index];
	if (!el || performance.now() - view.userScrollAt < MANUAL_SCROLL_HOLD_MS) return;
	const { body } = view.parts;
	body.scrollTo({ top: el.offsetTop - body.clientHeight / 2 + el.offsetHeight / 2, behavior: "smooth" });
}

function tick() {
	if (!view.open) return;
	view.frame = requestAnimationFrame(tick);
	if (!view.lines) return;
	const index = lineIndexAt(view.lines, runtime.player.currentTime + LEAD_SECONDS);
	if (index !== view.active) setActive(index);
	paintWords(view.wordEls[view.active], view.lines[view.active], runtime.player.currentTime + WORD_LEAD_SECONDS);
}

// ---- Opening and closing ----

export function openLyrics() {
	if (view.open || !trackAvailable()) return;
	ensureRoot();
	view.open = true;
	view.root.hidden = false;
	placeRoot();
	view.resizeObserver = new ResizeObserver(placeRoot);
	const main = document.querySelector(MAIN_VIEW_SELECTOR);
	if (main) view.resizeObserver.observe(main);
	setButtonActive(true);
	showTrack(state.current);
	view.userScrollAt = 0;
	view.frame = requestAnimationFrame(tick);
}

export function closeLyrics() {
	if (!view.open) return;
	view.open = false;
	cancelAnimationFrame(view.frame);
	view.resizeObserver?.disconnect();
	view.resizeObserver = null;
	view.token++; // an answer that is still on its way has nowhere to go
	view.key = null;
	view.root.hidden = true;
	setButtonActive(false);
}

export function toggleLyrics() {
	if (view.open) closeLyrics();
	else openLyrics();
}

// Called on every state change (from syncPlayerUi): the button is there while a track of ours is active, and an
// open view moves on to the next track by itself.
export function syncLyrics() {
	if (!trackAvailable()) {
		closeLyrics();
		syncCard(null);
		avail.key = null;
		if (view.button) mountButton(false);
		return;
	}
	checkAvailability(state.current);
	mountButton(true);
	syncLyricsCard();
	if (view.open && view.key !== trackKey(state.current)) showTrack(state.current);
}

// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initLyrics() {
	initCard({ onExpand: openLyrics });
	onSpicyLyricsChange(() => syncLyricsCard()); // the lookup for Spicy Lyrics ends after the last state change too
	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && view.open) closeLyrics();
	});
	// Going to another page of Spotify leaves the lyrics, like it does for Spotify's own lyrics view.
	try {
		Spicetify.Platform.History.listen(() => closeLyrics());
	} catch (error) {
		logWarn("could not watch page changes for the lyrics view", error);
	}
}
