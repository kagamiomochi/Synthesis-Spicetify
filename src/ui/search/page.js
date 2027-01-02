// The search page: tabs, sections, paging, routing.

import { config } from "../../config.js";
import { ALL_PAGE_ROWS, ALL_PAGE_TOPUP_ROUNDS, RELATED_TIMEOUT_MS, SEARCH_DEBOUNCE_MS } from "../../constants.js";
import { h } from "../../dom.js";
import { t } from "../../i18n/index.js";
import { providers } from "../../providers/index.js";
import { findScrollNode } from "../../spotify-ui.js";
import { NO_RESULTS } from "../../providers/shared.js";
import { isTrackActive, syncTakeover } from "../playerbar.js";
import { EVERY, serviceOf } from "./every.js";
import { KIND_IDS, KINDS, MIXED, RELATED_KIND, kindOfPath, shownTypes } from "./kinds.js";
import { extendAllPage, matchKind, mixedNeeded, refillQueues, startAllPage } from "./mix.js";
import { activePane, closePlaylist, loadPlaylistPane, playlistHeader } from "./playlist.js";
import { songRow, songsHeader } from "./rows.js";
import { newPane, paneOf, search, shownService } from "./state.js";
import { withTimeout } from "../../util.js";
import { openSettings } from "../settings/index.js";
import { logError, logWarn } from "../../log.js";

function ensureSection() {
	if (!search.section) {
		search.body = h("div", { class: "ss-body" });
		search.tabs = h(
			"div",
			{ class: "ss-tabs", role: "tablist" },
			...[EVERY, "spotify", ...Object.keys(providers)].map((id) =>
				h(
					"button",
					{ class: "ss-tab", role: "tab", "data-tab": id, onClick: () => setTab(id) },
					id === "spotify" ? t("tabSpotify") : serviceOf(id).label
				)
			)
		);
		// The pages of the selected service. They are hidden on the Spotify tab, which has its own filters.
		search.kinds = h(
			"div",
			{ class: "ss-tabs ss-kinds", role: "tablist" },
			...[["all", "kindAll"], ...KIND_IDS.map((kind) => [kind, KINDS[kind].label])].map(([kind, label]) => h("button", { class: "ss-tab ss-kind", role: "tab", "data-kind": kind, onClick: () => setKind(kind) }, t(label)))
		);
		search.section = h(
			"section",
			{ class: "ss-section" },
			search.tabs,
			search.kinds,
			search.body
		);
		applyTab();
	}
	return search.section;
}

// Reflect the selected tab on our section and on the Spotify results rendered next to it
function applyTab() {
	if (!search.section) return;
	const native = search.tab === "spotify";
	search.section.classList.toggle("ss-tab-spotify", native);
	for (const btn of search.tabs.children) btn.setAttribute("aria-selected", String(btn.dataset.tab === search.tab));
	for (const btn of search.kinds.children) btn.setAttribute("aria-selected", String(btn.dataset.kind === search.kind));
	const host = search.section.parentElement;
	if (search.host && search.host !== host) search.host.classList.remove("ss-native-hidden");
	search.host = host;
	host?.classList.toggle("ss-native-hidden", !native);
}

function setTab(id) {
	if (search.tab === id) return;
	search.playlist = null;
	search.tab = id;
	if (id !== "spotify") search.service = id;
	applyTab();
	if (id === "spotify") return;
	loadShown();
}

// Spotify's filter buttons are routes (/search/<query>/tracks, /search/<query>/artists), and so are our pages:
// choosing one navigates, and onRoute shows it. The filters we have no page for (podcasts...) show "All".
const kindPath = (kind) => (kind === "all" ? "" : `/${KINDS[kind].path}`);

function setKind(kind) {
	if (search.kind === kind) {
		// Choosing the page that is already open leaves the playlist that was opened on it.
		if (search.playlist) closePlaylist();
		return;
	}
	search.playlist = null;
	if (search.rawQuery) {
		Spicetify.Platform.History.push(`/search/${search.rawQuery}${kindPath(kind)}`);
	} else {
		search.kind = kind;
		applyTab();
		loadShown();
	}
	// A page can be shorter than the one before: bring the tabs back into view.
	search.section?.scrollIntoView({ block: "nearest" });
}

// Shows the shown page. Only the selected service is searched, so the others are not hit on every keystroke,
// and only the kinds of results the page needs: those that have not been searched for this query yet are searched now.
function loadShown() {
	const id = shownService();
	let started = false;
	for (const type of search.query ? shownTypes() : []) {
		if (paneOf(id, type).status !== "idle") continue;
		runSearch(id, type);
		started = true;
	}
	if (!started) renderSearch();
	ensureRelated(id);
}

// Looks up the results related to the top result of RELATED_KIND (the artists related to the top artist), once
// per query, as soon as the search of that kind is done. Only the "All" page uses them. A failure or a slow answer
// just leaves them out (the page waits for them a few seconds).
async function ensureRelated(id) {
	if (!RELATED_KIND || search.kind !== "all" || search.related[id] || !search.query) return;
	const pane = paneOf(id, RELATED_KIND);
	if (pane.status !== "done") return;
	const anchor = matchKind(RELATED_KIND, pane.results).anchor;
	const request = anchor && KINDS[RELATED_KIND].related(serviceOf(id), anchor);
	if (!request) {
		search.related[id] = { status: "none", list: [] };
		return;
	}
	const { token } = search;
	const entry = (search.related[id] = { status: "loading", list: [] });
	try {
		entry.list = await withTimeout(request, RELATED_TIMEOUT_MS, "related results");
	} catch (error) {
		if (token !== search.token) return;
		logWarn("related results failed", error);
	}
	if (token !== search.token) return;
	entry.status = "done";
	paneOf(id, "songs").mix = null; // the list is mixed anew with them
	if (id === shownService()) renderSearch();
}

function playbackNotice() {
	return h(
		"div",
		{ class: "ss-status" },
		h("span", {}, t("playbackOffNotice")),
		h("button", { class: "ss-link", onClick: openSettings }, t("openSettings"))
	);
}

// How a result of the paged list becomes an element: a row of the songs table, or a card of the grid. An opened
// playlist lists songs, although it is opened on the Playlists page.
const rowBuilder = (kind, inPlaylist) => (inPlaylist ? songRow : KINDS[kind].card);

// The results of the shown service by kind, as far as they are loaded (none for a search that failed or is not done).
const foundOf = (id) => Object.fromEntries(shownTypes().map((type) => [type, paneOf(id, type).status === "done" ? paneOf(id, type).results : []]));

// The Songs page is a table like Spotify's own; the footer stays inside it so that more rows land above it.
const songsTable = (pane) => h("div", { class: "ss-songs" }, songsHeader(), ...pane.results.map(songRow), pane.footer);

// Footer below the result rows: shows the loading state or a retry button, and is the sentinel that
// triggers loading the next page when it scrolls into view.
function updateFooter(pane) {
	pane.footer ??= h("div", { class: "ss-more" });
	const { footer } = pane;
	if (pane.loadingMore) {
		footer.replaceChildren(h("div", { class: "ss-status" }, t("loadingMore")));
	} else if (pane.moreError) {
		footer.replaceChildren(
			h(
				"div",
				{ class: "ss-status" },
				h("span", {}, `${t("loadMoreFailed")} ${pane.moreError}`),
				h("button", { class: "ss-link", onClick: loadMore }, t("retry"))
			)
		);
	} else {
		footer.replaceChildren();
	}
}

// (Re)start observing the footer of the shown pane. observe() reports the current state right away, so a
// footer that is already visible (few rows, tall window) immediately triggers the next page as well.
function armObserver() {
	const pane = activePane();
	if (!search.observer) {
		// rootMargin starts loading before the user actually reaches the bottom.
		search.observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) loadMore();
			},
			{ rootMargin: "0px 0px 400px 0px" }
		);
	}
	search.observer.disconnect();
	if (pane?.footer && pane.hasMore && !pane.moreError) search.observer.observe(pane.footer);
}

// Takes more of the other kinds when the "All" list is about to need more of them than are loaded: it is mixed
// in all the way down. A kind with nothing relevant in a batch is tried again a few times, then left alone.
async function topUpMixed(id, state, songsPane, token) {
	const reach = state.rows.length + songsPane.results.length - state.songsUsed;
	const failed = new Set();
	for (let round = 0; round < ALL_PAGE_TOPUP_ROUNDS; round++) {
		refillQueues(state, foundOf(id));
		const short = MIXED.filter((kind) => {
			const pane = paneOf(id, kind);
			return shownTypes().includes(kind) && !failed.has(kind) && pane.status === "done" && pane.hasMore && !pane.loadingMore && state.queue[kind].length < mixedNeeded(kind, reach);
		});
		if (!short.length) return;
		await Promise.all(
			short.map(async (kind) => {
				const pane = paneOf(id, kind);
				pane.loadingMore = true;
				try {
					const more = await pane.session.take(config.resultLimit);
					if (token !== search.token) return;
					pane.results.push(...more);
					pane.hasMore = more.length > 0 && pane.session.hasMore;
				} catch (error) {
					failed.add(kind);
					logWarn("loading more results to mix in failed", error);
				} finally {
					if (token === search.token) {
						pane.loadingMore = false;
						updateFooter(pane);
						if (pane === activePane()) armObserver();
					}
				}
			})
		);
		if (token !== search.token) return;
	}
	refillQueues(state, foundOf(id));
}

// The songs just loaded extend the list of the "All" page; the rows that are on screen stay as they are.
async function appendAllRows(pane, token) {
	const id = shownService();
	const state = pane.mix;
	if (!state) return;
	await topUpMixed(id, state, pane, token);
	if (token !== search.token) return;
	if (pane.mix !== state) {
		renderSearch(); // the list was mixed anew meanwhile
		return;
	}
	const before = state.rows.length;
	extendAllPage(state, pane.results, foundOf(id), !pane.hasMore);
	if (search.kind === "all" && !search.playlist && id === shownService()) {
		pane.footer.before(...state.rows.slice(before).map(({ kind, item }) => KINDS[kind].row(item)));
	}
}

async function loadMore() {
	const pane = activePane();
	if (!pane) return;
	const inAll = search.kind === "all" && !search.playlist; // the "All" page scrolls on through the songs
	const build = inAll ? null : rowBuilder(search.kind, Boolean(search.playlist)); // taken now: the page may change while loading
	const { session } = pane;
	if (!session || pane.loadingMore || !pane.hasMore || pane.status !== "done") return;
	const token = search.token;
	pane.loadingMore = true;
	pane.moreError = null;
	updateFooter(pane);
	try {
		const more = await session.take(config.resultLimit);
		if (token !== search.token) return;
		const start = pane.results.length;
		pane.results.push(...more);
		// An empty page means nothing new is left, even if the service still offers a continuation.
		pane.hasMore = more.length > 0 && session.hasMore;
		if (inAll) await appendAllRows(pane, token);
		else pane.footer.before(...more.map((row, i) => build(row, start + i)));
	} catch (error) {
		if (token !== search.token) return;
		logError("loading more results failed", error);
		pane.moreError = error?.message || String(error);
	} finally {
		// A newer search resets these fields itself, so a stale call must not touch them.
		if (token === search.token) {
			pane.loadingMore = false;
			updateFooter(pane);
			if (pane === activePane()) armObserver();
		}
	}
}

// What stands in place of the rows of a pane that has none: the search is running, it failed, or it found
// nothing. Null while the pane has not been searched yet and when it has rows.
function paneStatus(id, type, pane) {
	const label = serviceOf(id).label;
	if (pane.status === "loading") return h("div", { class: "ss-status" }, t("searching", label));
	if (pane.status === "error") {
		return h(
			"div",
			{ class: "ss-status" },
			h("span", {}, `${t("failed", label)} ${pane.error || ""}`),
			h("button", { class: "ss-link", onClick: () => (type.startsWith("pl:") ? loadPlaylistPane(search.playlist) : runSearch(id, type)) }, t("retry")),
			h("button", { class: "ss-link", onClick: openSettings }, t("openSettings"))
		);
	}
	if (pane.status === "done" && !pane.results.length) {
		const empty = type.startsWith("pl:") ? "playlistEmpty" : KINDS[type].empty;
		return h("div", { class: "ss-status" }, t(empty, label));
	}
	return null;
}

export function renderSearch() {
	if (!search.body) return;
	const id = shownService();
	const { kind } = search;
	search.observer?.disconnect();
	const children = [];
	if (search.playlist) {
		// An opened playlist: its header and its tracks as a table, in place of the page.
		const { playlist } = search;
		const type = `pl:${playlist.id}`;
		const pane = paneOf(playlist.provider, type);
		children.push(playlistHeader(playlist));
		if (!config.playbackEnabled) children.push(playbackNotice());
		const status = paneStatus(playlist.provider, type, pane);
		if (status) {
			children.push(status);
		} else if (pane.status === "done") {
			updateFooter(pane);
			children.push(songsTable(pane));
		}
	} else if (kind === "all") {
		const types = shownTypes().map((type) => [type, paneOf(id, type)]);
		// Wait for all searches so that rows do not jump around when a later one arrives.
		const related = search.related[id];
		const pending = types.find(([, pane]) => pane.status === "loading");
		if (pending) {
			children.push(paneStatus(id, pending[0], pending[1]));
		} else if (related?.status === "loading") {
			children.push(h("div", { class: "ss-status" }, t("searching", serviceOf(id).label)));
		} else {
			// A failed search is reported, and the others are still shown.
			for (const [type, pane] of types) {
				if (pane.status === "error") children.push(paneStatus(id, type, pane));
			}
			const found = Object.fromEntries(types.map(([type, pane]) => [type, pane.status === "done" ? pane.results : []]));
			// The list is kept with the songs: it only grows (see extendAllPage), so it is built once per query.
			const songsPane = paneOf(id, "songs");
			songsPane.mix ??= startAllPage(found.songs, found, related?.list ?? []);
			extendAllPage(songsPane.mix, found.songs, found, !songsPane.hasMore);
			const page = songsPane.mix;
			if (page.top?.kind === "songs" && !config.playbackEnabled) children.push(playbackNotice());
			if (page.top) children.push(KINDS[page.top.kind].topRow(page.top.item));
			children.push(...page.rows.map(({ kind: rowKind, item }) => KINDS[rowKind].row(item)));
			if (!page.top && !page.rows.length && !children.length) children.push(h("div", { class: "ss-status" }, t("noResults", serviceOf(id).label)));
			// The page scrolls on through the songs: the footer after the rows loads the next ones.
			if (songsPane.status === "done" && songsPane.hasMore) {
				updateFooter(songsPane);
				children.push(songsPane.footer);
			}
		}
	} else {
		const pane = paneOf(id, kind);
		const status = paneStatus(id, kind, pane);
		if (status) {
			children.push(status);
		} else if (pane.status === "done") {
			updateFooter(pane);
			if (kind === "songs" && !config.playbackEnabled) children.push(playbackNotice());
			children.push(kind === "songs" ? songsTable(pane) : h("div", { class: "ss-artist-grid" }, ...pane.results.map(rowBuilder(kind, false)), pane.footer));
		}
	}
	search.body.classList.toggle("ss-body-wide", Boolean(search.playlist) || kind !== "all");
	search.section?.classList.toggle("ss-in-playlist", Boolean(search.playlist));
	search.body.replaceChildren(...children);
	armObserver();
}

function attachSection() {
	if (!search.query || !search.section) return;
	if (!search.section.isConnected) {
		const body = document.querySelector('[data-testid="search-body"]');
		const scroll = body ? null : findScrollNode();
		const host = body || scroll?.firstElementChild || scroll;
		if (!host) return;
		host.prepend(search.section);
	}
	applyTab();
}

function detachSection() {
	search.observer?.disconnect();
	search.host?.classList.remove("ss-native-hidden");
	search.host = null;
	search.section?.remove();
}

// A new query: the results of every service are dropped, and the shown service is searched.
function startQuery(query) {
	search.token++;
	search.query = query;
	search.panes = {};
	search.related = {};
	search.playlist = null;
	ensureSection();
	loadShown();
}

// Searches one service for the current query and shows the outcome if that service is the shown one.

async function runSearch(id, type) {
	const { token, query } = search;
	const pane = paneOf(id, type);
	Object.assign(pane, newPane(), { status: "loading" });
	if (type !== "songs") paneOf(id, "songs").mix = null; // the "All" list is mixed anew with the new results
	if (id === shownService()) renderSearch();
	attachSection();

	try {
		// A service that cannot search for this kind (niconico has no albums) simply finds nothing.
		const session = KINDS[type].supports(serviceOf(id)) ? KINDS[type].search(id, query) : NO_RESULTS;
		// The first batch of songs must also fill the "All" page, which shows more rows than one page of results.
		const results = await session.take(type === "songs" ? Math.max(config.resultLimit, ALL_PAGE_ROWS) : config.resultLimit);
		if (token !== search.token) return;
		pane.session = session;
		pane.results = results;
		pane.hasMore = session.hasMore;
		pane.status = "done";
		if (type === RELATED_KIND) ensureRelated(id);
	} catch (error) {
		if (token !== search.token) return;
		logError("search failed", error);
		pane.error = error?.message || String(error);
		pane.status = "error";
	}
	if (id === shownService()) renderSearch();
	attachSection();
}

function onRoute(location) {
	const match = (location?.pathname || "").match(/^\/search\/([^/]+)(?:\/([^/]+))?/);
	clearTimeout(search.timer);
	if (!match) {
		search.token++;
		search.query = "";
		search.rawQuery = "";
		detachSection();
		return;
	}
	search.rawQuery = match[1];
	const kind = (match[2] && kindOfPath(match[2])) || "all";
	const kindChanged = kind !== search.kind;
	if (kindChanged) search.playlist = null;
	search.kind = kind;
	applyTab();
	let query = "";
	try {
		query = decodeURIComponent(match[1]).trim();
	} catch {
		query = match[1];
	}
	if (!query) {
		search.token++;
		search.query = "";
		search.rawQuery = "";
		detachSection();
		return;
	}
	if (query === search.query && shownTypes().every((type) => paneOf(shownService(), type).status !== "error")) {
		attachSection();
		if (kindChanged) loadShown();
		return;
	}
	// Spotify updates the route while typing, so debounce before hitting the service.
	search.timer = setTimeout(() => startQuery(query), SEARCH_DEBOUNCE_MS);
}

// Spotify re-renders the search page and may drop our section; re-attach when needed.
let attachScheduled = false;
// Side effects that used to run while the single file loaded: timers, listeners and observers.
export function initPage() {
	search.service = Object.keys(providers)[0];
	Spicetify.Platform.History.listen(onRoute);

	onRoute(Spicetify.Platform.History.location);

	new MutationObserver((mutations) => {
		if (attachScheduled || (!search.query && !isTrackActive())) return;
		// Ignore changes made by this extension to its own player bar elements.
		if (mutations.every((m) => m.target.closest?.(".ss-own"))) return;
		attachScheduled = true;
		requestAnimationFrame(() => {
			attachScheduled = false;
			attachSection();
			if (isTrackActive()) syncTakeover();
		});
	}).observe(document.body, { childList: true, subtree: true });
}
