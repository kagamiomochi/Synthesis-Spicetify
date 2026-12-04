// The search page: tabs, sections, paging, routing.

import { config } from "../../config.js";
import { ALL_PAGE_ARTISTS, ALL_PAGE_ARTIST_GAP, ALL_PAGE_FIRST_ARTIST, ALL_PAGE_RELATED, ALL_PAGE_ROWS, RELATED_TIMEOUT_MS, SEARCH_DEBOUNCE_MS } from "../../constants.js";
import { h } from "../../dom.js";
import { t } from "../../i18n/index.js";
import { providers } from "../../providers/index.js";
import { normalizeText } from "../../providers/youtube/client.js";
import { isTrackActive, syncTakeover } from "../playerbar.js";
import { activePane, closePlaylist, createPlaylistSearchOf, loadPlaylistPane, playlistCard, playlistHeader } from "./playlist.js";
import { artistCard, artistRow, songRow, songsHeader, topArtistRow, topResultRow, trackRow } from "./rows.js";
import { newPane, paneOf, search, shownService, shownTypes } from "./state.js";
import { withTimeout } from "../../util.js";
import { openSettings } from "../settings/index.js";

function ensureSection() {
	if (!search.section) {
		search.body = h("div", { class: "ss-body" });
		search.tabs = h(
			"div",
			{ class: "ss-tabs", role: "tablist" },
			...["spotify", ...Object.keys(providers)].map((id) =>
				h(
					"button",
					{ class: "ss-tab", role: "tab", "data-tab": id, onClick: () => setTab(id) },
					id === "spotify" ? t("tabSpotify") : providers[id].label
				)
			)
		);
		// The pages of the selected service. They are hidden on the Spotify tab, which has its own filters.
		search.kinds = h(
			"div",
			{ class: "ss-tabs ss-kinds", role: "tablist" },
			...[
				["all", "kindAll"],
				["songs", "kindSongs"],
				["playlists", "kindPlaylists"],
				["artists", "kindArtists"]
			].map(([kind, label]) => h("button", { class: "ss-tab ss-kind", role: "tab", "data-kind": kind, onClick: () => setKind(kind) }, t(label)))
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
// choosing one navigates, and onRoute shows it. The filters we have no page for (albums, podcasts...) show "All".
const KIND_PATHS = { all: "", songs: "/tracks", artists: "/artists", playlists: "/playlists" };
const PATH_KINDS = { tracks: "songs", artists: "artists", playlists: "playlists" };

function setKind(kind) {
	if (search.kind === kind) {
		// Choosing the page that is already open leaves the playlist that was opened on it.
		if (search.playlist) closePlaylist();
		return;
	}
	search.playlist = null;
	if (search.rawQuery) {
		Spicetify.Platform.History.push(`/search/${search.rawQuery}${KIND_PATHS[kind]}`);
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

// The artists that match the query: their name has every word of it. The best of them (named like the query,
// or starting with it) is the top artist, else the first one. Related artists are looked up for that one.
function matchingArtists(artists) {
	const query = normalizeText(search.query);
	const words = query.split(" ").filter(Boolean);
	const named = (artist) => normalizeText(artist.name);
	const relevant = artists.filter((artist) => words.length && words.every((word) => named(artist).includes(word)));
	const top = relevant.find((artist) => named(artist) === query) ?? relevant.find((artist) => named(artist).startsWith(query));
	return { relevant, top, anchor: top ?? relevant[0] };
}

// Looks up the artists related to the top artist, once per query, as soon as the artist search is done. Only the
// "All" page uses them. A failure or a slow answer just leaves them out (the page waits for them a few seconds).
async function ensureRelated(id) {
	const artists = paneOf(id, "artists");
	if (search.kind !== "all" || search.related[id] || artists.status !== "done" || !search.query) return;
	const anchor = matchingArtists(artists.results).anchor;
	if (!anchor || !providers[id].relatedArtists) {
		search.related[id] = { status: "none", list: [] };
		return;
	}
	const { token } = search;
	const entry = (search.related[id] = { status: "loading", list: [] });
	try {
		entry.list = await withTimeout(providers[id].relatedArtists(anchor), RELATED_TIMEOUT_MS, "related artists");
	} catch (error) {
		if (token !== search.token) return;
		console.warn("[Synthesis Spicetify] related artists failed", error);
	}
	if (token !== search.token) return;
	entry.status = "done";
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
const rowBuilder = (kind, inPlaylist) => (inPlaylist ? songRow : { artists: artistCard, playlists: playlistCard }[kind] ?? songRow);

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
	// The "All" page is a short overview and does not scroll on.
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

async function loadMore() {
	const pane = activePane();
	if (!pane) return;
	const build = rowBuilder(search.kind, Boolean(search.playlist)); // taken now: the page may change while loading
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
		pane.footer.before(...more.map((row, i) => build(row, start + i)));
		// An empty page means nothing new is left, even if the service still offers a continuation.
		pane.hasMore = more.length > 0 && session.hasMore;
	} catch (error) {
		if (token !== search.token) return;
		console.error("[Synthesis Spicetify] loading more results failed", error);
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
	const label = providers[id].label;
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
		const empty = type === "artists" ? "noArtists" : type === "playlists" ? "noPlaylistResults" : type.startsWith("pl:") ? "playlistEmpty" : "noResults";
		return h("div", { class: "ss-status" }, t(empty, label));
	}
	return null;
}

// The "All" page as one list, like Spotify's: the top result card, then songs with artists mixed in. YouTube Music
// ranks songs and artists in separate searches, so there is no common score to sort by. Instead an artist
// counts as relevant when its name contains every word of the query (the others stay on the Artists page),
// and the artists related to the top artist are mixed in as well. The top artist becomes the top result;
// without one, the first song is.
function buildAllPage(songs, artists, related) {
	const { relevant, top: topArtist, anchor } = matchingArtists(artists);
	const topSong = topArtist ? null : songs[0];
	const restSongs = songs.slice(topSong ? 1 : 0);
	const taken = new Set([topArtist?.id]);
	const fresh = (list, limit) => list.filter((artist) => !taken.has(artist.id) && taken.add(artist.id)).slice(0, limit);
	const matched = fresh(relevant, ALL_PAGE_ARTISTS);
	// The artist the related ones were looked up for (and anything already listed) is not shown a second time.
	taken.add(anchor?.id);
	const extras = [...matched, ...fresh(related, ALL_PAGE_RELATED)];

	// Artists go in after the first few songs and then far apart, so they never push the best songs away.
	const rows = [...restSongs];
	extras.forEach((artist, i) => rows.splice(Math.min(rows.length, ALL_PAGE_FIRST_ARTIST + i * ALL_PAGE_ARTIST_GAP), 0, artist));
	const shown = rows.slice(0, ALL_PAGE_ROWS);
	return { top: topArtist ?? topSong, rows: shown, more: rows.length > shown.length };
}

export function renderSearch() {
	if (!search.body) return;
	const id = shownService();
	const { kind } = search;
	const songs = paneOf(id, "songs");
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
		const artists = paneOf(id, "artists");
		// Wait for both searches so that rows do not jump around when the second one arrives.
		const related = search.related[id];
		const pending = [songs, artists].find((pane) => pane.status === "loading");
		if (pending) {
			children.push(paneStatus(id, pending === songs ? "songs" : "artists", pending));
		} else if (related?.status === "loading") {
			children.push(h("div", { class: "ss-status" }, t("searching", providers[id].label)));
		} else {
			// A failed search is reported, and the other one is still shown.
			for (const [type, pane] of [["songs", songs], ["artists", artists]]) {
				if (pane.status === "error") children.push(paneStatus(id, type, pane));
			}
			const page = buildAllPage(songs.status === "done" ? songs.results : [], artists.status === "done" ? artists.results : [], related?.list ?? []);
			if (page.top && "title" in page.top && !config.playbackEnabled) children.push(playbackNotice());
			if (page.top) children.push("title" in page.top ? topResultRow(page.top) : topArtistRow(page.top));
			children.push(...page.rows.map((row) => ("title" in row ? trackRow(row) : artistRow(row))));
			if (!page.top && !page.rows.length && !children.length) children.push(h("div", { class: "ss-status" }, t("noResults", providers[id].label)));
			if (page.more) children.push(h("div", { class: "ss-heading" }, h("span"), h("button", { class: "ss-link", onClick: () => setKind("songs") }, t("showAll"))));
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
	search.body.classList.toggle("ss-body-wide", Boolean(search.playlist) || kind === "songs" || kind === "artists" || kind === "playlists");
	search.section?.classList.toggle("ss-in-playlist", Boolean(search.playlist));
	search.body.replaceChildren(...children);
	if (search.playlist || kind !== "all") armObserver();
}

function attachSection() {
	if (!search.query || !search.section) return;
	if (!search.section.isConnected) {
		const scroll = document.querySelector(".main-view-container__scroll-node-child");
		if (!scroll) return;
		const host = scroll.querySelector('[data-testid="search-body"]') || scroll.firstElementChild || scroll;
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
	if (id === shownService()) renderSearch();
	attachSection();

	try {
		const session =
			type === "artists" ? providers[id].createArtistSearch(query) : type === "playlists" ? createPlaylistSearchOf(id, query) : providers[id].createSearch(query);
		// The first batch of songs must also fill the "All" page, which shows more rows than one page of results.
		const results = await session.take(type === "songs" ? Math.max(config.resultLimit, ALL_PAGE_ROWS) : config.resultLimit);
		if (token !== search.token) return;
		pane.session = session;
		pane.results = results;
		pane.hasMore = session.hasMore;
		pane.status = "done";
		if (type === "artists") ensureRelated(id);
	} catch (error) {
		if (token !== search.token) return;
		console.error("[Synthesis Spicetify] search failed", error);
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
	const kind = match[2] ? PATH_KINDS[match[2]] ?? "all" : "all";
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
