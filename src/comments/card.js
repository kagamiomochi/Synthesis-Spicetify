// The comments card of the Now Playing view, under the lyrics card. It is folded until the user opens it, so that
// no comment is requested before it is asked for. Comments that carry a playback time seek there on click.

import { config } from "../config.js";
import { h } from "../dom.js";
import { t } from "../i18n/index.js";
import { findHost } from "../lyrics/card.js";
import { trackKey } from "../playback/audio-cache.js";
import { seekSpotify } from "../playback/control.js";
import { runtime } from "../playback/state.js";
import { providers } from "../providers/index.js";
import { logWarn } from "../log.js";

const RECHECK_MS = 1500; // Spotify's re-renders drop the card, so it is looked for at this interval
const MANUAL_SCROLL_HOLD_MS = 3000;

const card = { el: null, body: null, list: null, foot: null, toggle: null, want: null, key: null, open: false, token: 0, timed: [], active: -1, userScrollAt: 0, followTimer: 0 };

const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function ensureCard() {
	if (card.el) return;
	card.toggle = h("button", { class: "ss-link", onClick: () => setOpen(!card.open) });
	card.list = h("div", {});
	card.foot = h("div", { class: "ss-comments-status" });
	card.body = h("div", { class: "ss-comments-body" }, card.list, card.foot);
	card.el = h("div", { class: "ss-comments" }, h("div", { class: "ss-comments-head" }, h("div", { class: "ss-comments-title" }, t("commentsTitle")), card.toggle), card.body);
	for (const name of ["wheel", "touchmove", "pointerdown"]) {
		card.body.addEventListener(name, () => (card.userScrollAt = performance.now()), { passive: true });
	}
}

function setOpen(open) {
	card.open = open;
	card.key = null; // load (or clear) again
	apply();
}

// Comments with an author get an avatar column. The others (niconico) are one line each, with the time as the column.
function row({ author, text, at, meta, avatar }) {
	const time = at === null || at === undefined ? null : h("button", { class: "ss-comment-time", onClick: () => seekSpotify(at) }, formatTime(at));
	// A long comment is cut off after a few lines until it is clicked.
	const body = h("div", { class: "ss-comment-text", onClick: (event) => event.currentTarget.classList.toggle("ss-comment-expanded") }, text);
	if (!author) return h("div", { class: "ss-comment ss-comment-compact" }, time || h("span", {}), body);
	const icon = h("div", { class: "ss-comment-avatar" }, [...author][0]);
	// The initial stays underneath, for when the picture cannot be loaded.
	if (avatar) icon.append(h("img", { src: avatar, alt: "", loading: "lazy", onError: (event) => event.currentTarget.remove() }));
	const head = h("div", { class: "ss-comment-head" }, h("span", { class: "ss-comment-author" }, author), time);
	return h("div", { class: "ss-comment" }, icon, h("div", { class: "ss-comment-main" }, head, body, meta ? h("div", { class: "ss-comment-meta" }, meta) : h("span", {})));
}

function setStatus(text, label, action) {
	card.foot.replaceChildren(...[text, action ? h("button", { class: "ss-link", onClick: action }, label) : null].filter(Boolean));
}

async function loadPage(track, token, cursor) {
	setStatus(t("commentsLoading"));
	try {
		const { comments, next, follow } = await providers[track.provider].fetchComments(track, cursor);
		if (token !== card.token) return;
		const rows = comments.map(row);
		card.list.append(...rows);
		if (follow) card.timed = comments.map((comment, i) => ({ at: comment.at, el: rows[i] }));
		if (next) setStatus("", t("commentsMore"), () => loadPage(track, token, next));
		else setStatus(card.list.childElementCount ? "" : t("commentsNone"));
	} catch (error) {
		if (token !== card.token) return;
		logWarn("comment lookup failed", error);
		setStatus(t("commentsFailed", error?.message || error), t("retry"), () => loadPage(track, token, cursor));
	}
}

function show(track) {
	const token = ++card.token;
	card.key = trackKey(track);
	card.timed = [];
	card.active = -1;
	card.list.replaceChildren();
	card.foot.replaceChildren();
	card.body.hidden = !card.open;
	card.toggle.textContent = t(card.open ? "commentsHide" : "commentsShow");
	if (card.open) loadPage(track, token);
}

// For comments that are sorted by playback time: keeps the latest one that has been reached in view.
function follow() {
	if (!card.timed.length || !card.el?.isConnected) return;
	const now = runtime.player.currentTime;
	let index = -1;
	while (index + 1 < card.timed.length && card.timed[index + 1].at <= now) index++;
	if (index === card.active) return;
	card.timed[card.active]?.el.classList.remove("ss-comment-active");
	card.active = index;
	const el = card.timed[index]?.el;
	el?.classList.add("ss-comment-active");
	if (performance.now() - card.userScrollAt < MANUAL_SCROLL_HOLD_MS) return;
	card.body.scrollTo({ top: el ? el.offsetTop - card.body.clientHeight + el.offsetHeight : 0, behavior: "smooth" });
}

// Puts the card after the lyrics card, or first in the panel when there is none.
function apply() {
	const track = card.want;
	const host = track && findHost();
	if (!host) {
		card.el?.remove();
		card.token++;
		card.key = null;
		return;
	}
	ensureCard();
	if (card.el.parentElement !== host.parent) {
		const lyrics = host.parent.querySelector(":scope > .ss-card");
		if (lyrics) lyrics.after(card.el);
		else host.top ? host.parent.prepend(card.el) : host.parent.append(card.el);
	}
	if (card.key !== trackKey(track)) show(track);
}

// Called on every state change: `track` is the active track of ours, or null.
export function syncComments(track) {
	// The setting hides the whole card, so a disabled lookup is the same as no track.
	card.want = config.commentsEnabled && track && providers[track.provider]?.fetchComments ? track : null;
	// The timers only run while there is a track to show comments for.
	if (card.want && !card.followTimer) {
		let ticks = 0;
		card.followTimer = setInterval(() => {
			if (++ticks % (RECHECK_MS / 250) === 0) apply();
			follow();
		}, 250);
	} else if (!card.want && card.followTimer) {
		clearInterval(card.followTimer);
		card.followTimer = 0;
	}
	apply();
}
