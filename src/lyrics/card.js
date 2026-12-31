// The lyrics card. It sits in Spotify's Now Playing view (the panel on the right), at the top of the sections under
// the track widget, which is where Spotify puts its own lyrics card. It shows the same lyrics as the full view (lyrics/view.js):
// synced lyrics follow the audio and a click on a line seeks to it. Its expand button opens the full view.
//
// Spotify's React nodes are never modified: the card is one element of ours that is inserted among them, and it is
// put back when Spotify's re-renders drop it (a track change rebuilds the panel). Spotify's class names are
// generated (hashed) and change between releases, so the panel is found by attributes that are meant to stay:
// data-npv-root on the panel, data-testid on the cover, and the <section>s that hold its cards.

import { h } from "../dom.js";
import { t } from "../i18n/index.js";
import { ICONS } from "../icons.js";
import { accentColor } from "../placeholders/accent.js";
import { trackKey } from "../playback/audio-cache.js";
import { seekSpotify } from "../playback/control.js";
import { runtime } from "../playback/state.js";
import { lineIndexAt } from "./lrc.js";
import { loadLyrics } from "./lrclib.js";
import { loadWordLines } from "./lyricsfile.js";
import { sourceLink } from "./source.js";
import { paintWords, WORD_LEAD_SECONDS, wordElements } from "./words.js";
import { logWarn } from "../log.js";

const LEAD_SECONDS = 0.15; // a line lights up a little early, so that it is already there when it is sung
const MANUAL_SCROLL_HOLD_MS = 3000; // after the user scrolls by hand, the card does not scroll by itself for this long
const RECHECK_MS = 1500; // the card is looked for at this interval too, in case no DOM change told us it was dropped
const DEBOUNCE_MS = 100; // DOM changes are folded into one check per this time
const NPV_ROOT_SELECTOR = '[data-npv-root="true"]';
const COVER_SELECTOR = '[data-testid="cover-art-slot"]';
const SECTION_SELECTOR = "section";

const card = {
	el: null, // the card
	parts: null, // { title, body, lines, foot }
	want: null, // the track the card should show, or null when it should not be there
	key: null, // track key the card shows
	token: 0, // every lookup takes a new one, which drops the answer of an older lookup
	lines: null, // synced lines of the shown track, or null
	lineEls: [],
	wordEls: [], // per line: the word elements, or an empty list
	active: -1,
	frame: 0,
	userScrollAt: 0,
	timer: 0, // a DOM-change check is already scheduled
	onExpand: null,
};

function ensureCard() {
	if (card.el) return;
	const title = h("div", { class: "ss-card-title" }, t("lyricsButton"));
	const expand = h("button", { class: "ss-btn ss-card-expand", title: t("lyricsExpand"), "aria-label": t("lyricsExpand"), onClick: () => card.onExpand?.(), html: ICONS.expand });
	const lines = h("div", { class: "ss-card-lines" });
	const body = h("div", { class: "ss-card-body" }, lines);
	const foot = h("div", { class: "ss-card-foot" });
	card.el = h("div", { class: "ss-card" }, h("div", { class: "ss-card-head" }, title, expand), body, foot);
	card.parts = { title, body, lines, foot };
	// A manual scroll holds the automatic one for a moment, so that the card does not fight the user's hand.
	for (const name of ["wheel", "touchmove", "pointerdown"]) {
		body.addEventListener(name, () => (card.userScrollAt = performance.now()), { passive: true });
	}
}

// Where the card goes: { parent, top }. Normally the element that holds the sections of the panel (next up, about
// the artist...), where the card goes first. While the panel has no section yet, the block under the cover, which
// holds the track widget and the sections, takes it at the end; the card moves once a section appears.
export function findHost() {
	const root = document.querySelector(NPV_ROOT_SELECTOR);
	if (!root) return null;
	const section = root.querySelector(SECTION_SELECTOR);
	if (section?.parentElement) return { parent: section.parentElement, top: true };
	const below = root.querySelector(COVER_SELECTOR)?.nextElementSibling;
	return below ? { parent: below, top: false } : null;
}

// The frame of the cover art in the panel, or null while the panel is closed.
export const findCover = () => document.querySelector(NPV_ROOT_SELECTOR)?.querySelector(COVER_SELECTOR) ?? null;

// Puts the card in the panel (again: Spotify's re-renders may drop it). Returns whether it is there.
function mount() {
	const host = findHost();
	if (!host) return false;
	ensureCard();
	if (card.el.parentElement !== host.parent) host.top ? host.parent.prepend(card.el) : host.parent.append(card.el);
	return true;
}

function unmount() {
	cancelAnimationFrame(card.frame);
	card.frame = 0;
	card.token++; // an answer that is still on its way has nowhere to go
	card.key = null;
	card.lines = null;
	card.lineEls = [];
	card.wordEls = [];
	card.active = -1;
	card.el?.remove();
}

// ---- Content ----

function resetLines() {
	cancelAnimationFrame(card.frame);
	card.frame = 0;
	card.lines = null;
	card.lineEls = [];
	card.wordEls = [];
	card.active = -1;
	card.parts.body.scrollTop = 0;
	card.userScrollAt = 0;
	card.parts.foot.replaceChildren();
}

function showMessage(text, retry) {
	resetLines();
	card.parts.lines.replaceChildren(h("div", { class: "ss-card-status" }, text, retry ? h("button", { class: "ss-link", onClick: retry }, t("retry")) : null));
}

// Draws synced lines; a line with word timing gets one element per word.
function drawSynced(synced) {
	card.lines = synced;
	card.active = -1;
	card.wordEls = synced.map(wordElements);
	card.lineEls = synced.map((line, i) => {
		const content = card.wordEls[i].length ? card.wordEls[i] : [line.text || "\u266a"];
		return h("p", { class: line.text ? "ss-card-line" : "ss-card-line ss-card-gap", onClick: () => seekSpotify(line.time) }, ...content);
	});
	card.parts.lines.replaceChildren(...card.lineEls);
}

// Line-synced lyrics are in the card already; word timing replaces them once it is parsed.
async function upgradeToWords(result, token) {
	try {
		const words = await loadWordLines(result);
		if (words && token === card.token) drawSynced(words);
	} catch (error) {
		logWarn("could not read the word-synced lyrics", error);
	}
}

function render(result) {
	resetLines();
	const { lines, foot } = card.parts;
	if (result.kind === "synced") {
		drawSynced(result.lines);
		upgradeToWords(result, card.token);
		card.frame = requestAnimationFrame(tick);
	} else if (result.kind === "plain") {
		lines.replaceChildren(...result.text.split(/\r?\n/).map((text) => h("p", { class: text.trim() ? "ss-card-line ss-card-plain" : "ss-card-space" }, text)));
	} else {
		showMessage(t(result.kind === "instrumental" ? "lyricsInstrumental" : "lyricsNone"));
	}
	const link = sourceLink(result);
	if (link) foot.append(link);
}

function setAccent(url, token) {
	card.el.style.removeProperty("--ss-lyrics-accent");
	accentColor(url).then((rgb) => {
		if (rgb && token === card.token && card.el) card.el.style.setProperty("--ss-lyrics-accent", `rgb(${rgb.join(", ")})`);
	});
}

async function show(track) {
	const token = ++card.token;
	card.key = trackKey(track);
	setAccent(track.thumbnail, token);
	showMessage(t("lyricsLoading"));
	try {
		const result = await loadLyrics(track);
		if (token === card.token) render(result);
	} catch (error) {
		if (token !== card.token) return;
		logWarn("lyrics lookup failed", error);
		showMessage(t("lyricsFailed", error?.message || error), () => show(track));
	}
}

// ---- Following the audio ----

function setActive(index) {
	const els = card.lineEls;
	els.forEach((el, i) => {
		el.classList.toggle("ss-card-active", i === index);
		el.classList.toggle("ss-card-past", i < index);
	});
	card.active = index;
	const el = els[index];
	if (!el || performance.now() - card.userScrollAt < MANUAL_SCROLL_HOLD_MS) return;
	const { body } = card.parts;
	body.scrollTo({ top: el.offsetTop - body.clientHeight / 2 + el.offsetHeight / 2, behavior: "smooth" });
}

function tick() {
	// The loop ends by itself when the card is gone; render() starts it again.
	if (!card.lines || !card.el?.isConnected) {
		card.frame = 0;
		return;
	}
	card.frame = requestAnimationFrame(tick);
	const index = lineIndexAt(card.lines, runtime.player.currentTime + LEAD_SECONDS);
	if (index !== card.active) setActive(index);
	paintWords(card.wordEls[card.active], card.lines[card.active], runtime.player.currentTime + WORD_LEAD_SECONDS);
}

// ---- Keeping the card in the panel ----

// Brings the card to the state card.want asks for. Cheap enough to run on every DOM change of the panel.
function apply() {
	const track = card.want;
	if (!track) {
		if (card.el?.isConnected) unmount();
		return;
	}
	if (!mount()) {
		// The panel is closed or shows something else (the queue, say): nothing to put the card in.
		if (card.key !== null) unmount();
		return;
	}
	if (card.key !== trackKey(track)) show(track);
	else if (card.lines && !card.frame) card.frame = requestAnimationFrame(tick);
}

// Spotify rebuilds the panel when the track changes or the panel is opened, so the card is checked again after the
// DOM changes. The checks are folded into one per DEBOUNCE_MS, and a check is two lookups when there is nothing to do.
function scheduleApply() {
	if (card.timer) return;
	card.timer = setTimeout(() => {
		card.timer = 0;
		apply();
	}, DEBOUNCE_MS);
}

// Whether the Now Playing panel is open (there is a place to put the card in).
export const isPanelOpen = () => Boolean(findHost());

// Whether the card is in the panel right now.
export const isCardShown = () => Boolean(card.el?.isConnected);

// Brings the card into view (used when the player bar's lyrics button is pressed while the panel is open).
export function revealCard() {
	card.el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

// Called on every state change (from syncLyrics): `track` is the track whose lyrics the card should show, or null
// when there should be no card (no lyrics, lyrics turned off, nothing playing).
export function syncCard(track) {
	card.want = track;
	apply();
}

// onExpand: opens the full lyrics view.
export function initCard({ onExpand }) {
	card.onExpand = onExpand;
	new MutationObserver(scheduleApply).observe(document.body, { childList: true, subtree: true });
	setInterval(apply, RECHECK_MS);
}
