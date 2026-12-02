// State of the search page integration.

export const search = {
	query: "",
	token: 0,
	timer: null,
	section: null,
	body: null,
	tabs: null,
	kinds: null,
	tab: "spotify", // "spotify", or the id of a service
	kind: "all", // the page of the selected service: "all", "songs", "artists" or "playlists" (follows Spotify's filter buttons)
	playlist: null, // the playlist that is opened on the Playlists page: its tracks are shown instead of the page
	rawQuery: "", // the query as it stands in the route, still URL-encoded
	service: null, // (set by initPage) // the service tab selected last: its results are shown, and kept ready while the Spotify tab is open
	host: null,
	panes: {}, // "<service id>:<songs|artists>" -> those results of that service for the current query
	related: {}, // service id -> { status: "loading" | "done" | "none", list: [] }: artists related to the top artist
	observer: null // fires when the footer of the shown pane comes close to the visible area
};

// The results of one service for the current query. Besides the rows it holds the paged search session
// (infinite scroll) and a footer element that doubles as the scroll sentinel.
export const newPane = () => ({ status: "idle", results: [], error: null, session: null, hasMore: false, loadingMore: false, moreError: null, footer: null });
export const paneOf = (id, type) => (search.panes[`${id}:${type}`] ??= newPane());
// The service whose results the body shows (on the Spotify tab, the one that was selected last).
export const shownService = () => (search.tab === "spotify" ? search.service : search.tab);
// The kinds of results the shown page is made of: "All" shows both, the other pages one each.
export const shownTypes = () => (search.kind === "all" ? ["songs", "artists"] : [search.kind]);