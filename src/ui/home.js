// The shelf on Spotify's home page: recommended songs that Spotify does not have (see home/picks.js).

import { config } from "../config.js";
import { h } from "../dom.js";
import { picks, loadPicks, waitBeforeRefresh } from "../home/picks.js";
import { playNow } from "../handoff/actions.js";
import { t } from "../i18n/index.js";
import { ICONS } from "../icons.js";
import { loadImage } from "../images.js";
import { openInBrowser } from "../providers/index.js";
import { debug, notify } from "../util.js";
import { onArtistEnter } from "./search/rows.js";
import { SHELF_SELECTORS, SCROLL_SELECTORS, findScrollNode } from "../spotify-ui.js";

// Shelves of Spotify's home page, in the order they are tried. Ours goes in front of the first one that is found,
// so it ends up below the filter chips and above Spotify's own shelves.
const SHELF_SHOWN = 10; // how many cards the shelf shows before "Show all"
const CARD_PADDING = 12; // the padding of .ss-acard, between the edge of a card and its cover
const START_DELAY_MS = 1500; // the longest the first look-up waits for an idle moment, so that it does not compete with Spotify's own start-up
const WHEEL_EASE_MS = 40; // time constant of the Shift + wheel glide: larger is smoother but slower to settle

// The shelf (in the home page) and the page of all picks (opened by "Show all"). The page is the home route with a flag
// in its history state, drawn over the home page: the back button of Spotify leads back to the home page.
const home = { section: null, body: null, toggle: null, page: null, pageBody: null, allKey: null, started: false, observer: null, scheduled: false, loggedMissing: false, rowObserver: null };

const isHome = () => Spicetify.Platform.History.location?.pathname === "/";
// The page of all picks is the history entry that "Show all" pushed. It is told by its key as well as by its state,
// because the history of Spotify may drop the state of a pushed location.
const isAllPage = () => {
	const location = Spicetify.Platform.History.location;
	return isHome() && (Boolean(location?.state?.synthesisAll) || (home.allKey != null && location.key === home.allKey));
};
// Only worth showing when its songs can be played.
const enabled = () => config.homeRecommend && config.playbackEnabled;

function pickCard(track) {
	const img = h("img", { class: "ss-acard-cover", alt: "", loading: "lazy" });
	loadImage(img, track.thumbnail);
	const open = () => openInBrowser(track);
	const play = (event) => {
		event.stopPropagation();
		playNow(track); // nothing is awaited first: choosing the placeholder folder needs the click's user gesture
	};
	return h(
		"div",
		{ class: "ss-acard", role: "link", tabindex: "0", title: t("openBrowser"), onClick: open, onKeydown: onArtistEnter(open) },
		h("div", { class: "ss-acard-art" }, img, h("button", { class: "ss-acard-play", title: t("play"), "aria-label": t("play"), html: ICONS.play, onClick: play })),
		h("div", { class: "ss-acard-title" }, track.title),
		h("div", { class: "ss-acard-sub" }, track.artists.join(", "))
	);
}

function refresh() {
	if (picks.status === "loading") return; // a look-up is running already (the page shows it)
	const wait = waitBeforeRefresh();
	if (wait > 0) {
		notify(t("homeRefreshWait", Math.ceil(wait / 1000)));
		return;
	}
	loadPicks({ force: true, onChange: render });
}

function note(text, withRetry = false) {
	return h("div", { class: "ss-home-note" }, text, withRetry && h("button", { class: "ss-home-link", onClick: refresh }, t("retry")));
}

// What a list of picks is drawn as: the cards, or a note when there is nothing to show.
function content(tracks, className) {
	if (picks.status === "loading" || picks.status === "idle") return note(t("homeLoading"));
	if (tracks.length) {
		const list = h("div", { class: className }, ...tracks.map(pickCard));
		if (className === "ss-home-row") return scrollableRow(list);
		return list;
	}
	if (picks.reason === "noSeeds") return note(t("homeNoSeeds"));
	if (picks.reason === "none") return note(t("homeNone"));
	return note(t("homeFailed"), true);
}

// Glides a row sideways towards a target. Each wheel notch moves the target further, so quick notches add up
// instead of restarting the animation (as repeated scrollBy calls with behavior: "smooth" would).
function wheelGlide(row) {
	let frame = 0;
	let target = 0;
	let position = 0; // kept apart from scrollLeft, which the browser may round
	let written = 0; // what scrollLeft read back as after the last frame
	let time = 0;
	const stop = () => {
		cancelAnimationFrame(frame);
		frame = 0;
	};
	const step = (now) => {
		frame = 0;
		// Give way when the row was scrolled by something else, or was taken out of the page.
		if (!row.isConnected || Math.abs(row.scrollLeft - written) > 1) return;
		// The share covered depends on the elapsed time, so the speed is the same at any refresh rate.
		position += (target - position) * (1 - Math.exp(-Math.max(0, now - time) / WHEEL_EASE_MS));
		time = now;
		const done = Math.abs(target - position) < 0.5;
		row.scrollLeft = done ? target : position;
		written = row.scrollLeft;
		if (!done) frame = requestAnimationFrame(step);
	};
	const by = (delta) => {
		if (!frame) {
			target = position = written = row.scrollLeft;
			time = performance.now();
			frame = requestAnimationFrame(step);
		}
		target = Math.max(0, Math.min(row.scrollWidth - row.clientWidth, target + delta));
	};
	return { by, stop };
}

// The shelf row, with arrows at its edges that scroll it by one screen, like the shelves of Spotify's home page.
// Shift + wheel (smoothly) or a sideways swipe scrolls the row only. Left to itself, Spotify scrolls the whole page with it.
// An arrow only shows while there is more to see in its direction.
function scrollableRow(row) {
	// Spotify's content is inset from the main view, but a row that scrolls should reach both edges of the view.
	// The row is widened by the inset and padded by the same amount (less the card padding), so the covers at rest
	// line up with those of Spotify's own shelves.
	const bleed = () => {
		const view = row.closest(SCROLL_SELECTORS.join(", "));
		if (!view) return; // not in the page yet
		const outer = view.getBoundingClientRect();
		const inner = row.parentElement.getBoundingClientRect();
		for (const [side, inset] of [["Left", inner.left - outer.left], ["Right", outer.right - inner.right]]) {
			const reach = Math.max(0, inset);
			const pad = `${Math.max(0, reach - CARD_PADDING)}px`;
			row.style[`margin${side}`] = `${-reach}px`;
			row.style[`padding${side}`] = pad;
			row.style[`scrollPadding${side}`] = pad;
		}
	};
	const update = () => {
		bleed();
		const overflow = row.scrollWidth > row.clientWidth + 1;
		back.hidden = !overflow || row.scrollLeft <= 1;
		next.hidden = !overflow || row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
		// Fade out the edges that still have cards beyond them.
		row.classList.toggle("ss-home-fade-left", !back.hidden);
		row.classList.toggle("ss-home-fade-right", !next.hidden);
	};
	const glide = wheelGlide(row);
	const scrollBy = (dir) => {
		glide.stop();
		row.scrollBy({ left: dir * row.parentElement.clientWidth, behavior: "smooth" });
	};
	const back = h("button", { class: "ss-home-arrow ss-home-arrow-left", title: t("scrollLeft"), "aria-label": t("scrollLeft"), html: ICONS.back, onClick: () => scrollBy(-1) });
	const next = h("button", { class: "ss-home-arrow ss-home-arrow-right", title: t("scrollRight"), "aria-label": t("scrollRight"), html: ICONS.chevronRight, onClick: () => scrollBy(1) });
	row.addEventListener(
		"wheel",
		(event) => {
			const delta = event.shiftKey ? event.deltaX || event.deltaY : event.deltaX;
			if (!delta || row.scrollWidth <= row.clientWidth) return;
			event.preventDefault();
			event.stopPropagation();
			// A sideways swipe without Shift is smooth already, and easing it would only make it lag.
			if (event.shiftKey) glide.by(delta);
			else {
				glide.stop();
				row.scrollLeft += delta;
			}
		},
		{ passive: false }
	);
	row.addEventListener("scroll", update);
	// The row gets its size once it is in the page, and again when the window or the layout changes.
	home.rowObserver?.disconnect();
	home.rowObserver = new ResizeObserver(update);
	home.rowObserver.observe(row);
	update();
	return h("div", { class: "ss-home-shelf" }, row, back, next);
}

function render() {
	home.rowObserver?.disconnect();
	home.rowObserver = null;
	if (home.body) {
		home.body.replaceChildren(content(picks.tracks.slice(0, SHELF_SHOWN), "ss-home-row"));
		// "Show all" only when there is more than the shelf shows.
		home.toggle.hidden = picks.status !== "done" || picks.tracks.length <= SHELF_SHOWN;
	}
	home.pageBody?.replaceChildren(content(picks.tracks, "ss-home-grid"));
}

function openAll() {
	const state = { synthesisAll: true };
	Spicetify.Platform.History.push({ pathname: "/", state }, state);
	const location = Spicetify.Platform.History.location;
	home.allKey = location?.key ?? null;
	debug("home", "opened the page of all picks", { pathname: location?.pathname, key: location?.key, state: location?.state });
	onRoute();
}

function ensureSection() {
	if (!home.section) {
		home.body = h("div", { class: "ss-home-body" });
		home.toggle = h("button", { class: "ss-home-link", hidden: true, onClick: openAll }, t("showAll"));
		home.section = h(
			"section",
			{ class: "ss-home" },
			h(
				"div",
				{ class: "ss-home-head" },
				h("h2", { class: "ss-home-title" }, t("homeTitle")),
				h("div", { class: "ss-home-actions" }, h("button", { class: "ss-home-link", onClick: refresh }, t("homeRefresh")), home.toggle)
			),
			home.body
		);
		render();
	}
	return home.section;
}

function ensurePage() {
	if (!home.page) {
		home.pageBody = h("div", { class: "ss-home-body" });
		home.page = h(
			"section",
			{ class: "ss-home ss-home-page" },
			h(
				"div",
				{ class: "ss-home-head" },
				h("button", { class: "ss-home-back", title: t("playlistBack"), "aria-label": t("playlistBack"), html: ICONS.back, onClick: () => Spicetify.Platform.History.goBack() }),
				h("h2", { class: "ss-home-title" }, t("homeTitle")),
				h("div", { class: "ss-home-actions" }, h("button", { class: "ss-home-link", onClick: refresh }, t("homeRefresh")))
			),
			home.pageBody
		);
		render();
	}
	return home.page;
}

// The look-up starts once per session, the first time the shelf is wanted.
function startOnce() {
	if (home.started) return;
	home.started = true;
	// It starts at the first idle moment instead of after a fixed delay; the delay is only the latest it may wait.
	(window.requestIdleCallback || ((fn) => setTimeout(fn, START_DELAY_MS)))(() => loadPicks({ onChange: render }), { timeout: START_DELAY_MS });
}

function detach() {
	home.section?.remove();
	detachPage();
}

function detachPage() {
	home.page?.remove();
	document.querySelector(".ss-home-page-host")?.classList.remove("ss-home-page-host");
}

// Draws the page of all picks over the home page, which stays underneath but hidden.
function attachPage(scroll) {
	home.section?.remove();
	const page = ensurePage();
	scroll.classList.add("ss-home-page-host");
	if (page.isConnected && scroll.contains(page)) return;
	scroll.append(page);
	page.scrollIntoView({ block: "start" });
}

// Puts the shelf into the home page, or takes it out when it is not wanted. Spotify draws the page itself and
// may replace it at any time, so this runs again whenever the page changes (see watch).
function attach() {
	if (!isHome()) return;
	if (!enabled()) return detach();
	startOnce();
	const scroll = findScrollNode();
	if (!scroll) return;
	if (isAllPage()) return attachPage(scroll);
	detachPage();
	const section = ensureSection();
	if (section.isConnected && scroll.contains(section)) return;
	const anchor = SHELF_SELECTORS.map((selector) => scroll.querySelector(selector)).find(Boolean);
	if (!anchor) {
		// The page is probably still loading. If it never gets a shelf we know, say once what is there.
		if (!home.loggedMissing && scroll.childElementCount) {
			home.loggedMissing = true;
			debug("home", "no shelf to put the recommendations in front of yet", {
				children: Array.from(scroll.querySelectorAll("[data-testid]"), (el) => `${el.tagName.toLowerCase()}[data-testid=${el.dataset.testid}]`).slice(0, 15)
			});
		}
		return;
	}
	// Line up with the shelves around it.
	const style = getComputedStyle(anchor);
	section.style.paddingLeft = style.paddingLeft;
	section.style.paddingRight = style.paddingRight;
	anchor.before(section);
}

function watch() {
	home.observer ??= new MutationObserver((mutations) => {
		// Ignore what this shelf does to itself.
		if (home.scheduled || mutations.every((mutation) => mutation.target.closest?.(".ss-home"))) return;
		home.scheduled = true;
		requestAnimationFrame(() => {
			home.scheduled = false;
			attach();
		});
	});
	home.observer.observe(document.body, { childList: true, subtree: true });
}

function onRoute() {
	if (isHome()) {
		watch();
		attach();
	} else {
		home.observer?.disconnect();
		detach();
	}
}

// Called when a setting that decides whether the shelf is shown has changed.
export function syncHome() {
	onRoute();
}

export function initHome() {
	Spicetify.Platform.History.listen(onRoute);
	onRoute();
}
