// Version, URLs and numeric limits shared across the extension.

/* VERSION */ export const VERSION = "v0.11.1";
// The setup script is taken from main: a release tag can predate the file and then the URL is a 404.
const WISP_SCRIPT_URL = "https://raw.githubusercontent.com/kagamiomochi/Synthesis-Spicetify/main/setup.mjs";
// One command for Linux, macOS and Windows (PowerShell 7+ or CMD). Node.js is a requirement anyway, so it does
// the download: `curl` is an Invoke-WebRequest alias in PowerShell and `curl.exe` does not exist elsewhere.
// The script is saved into a new temporary directory, so that no file of the user is overwritten or removed.
// It is deleted once it succeeded; after a failure it is kept and its path is printed.
// The words after the quoted program are passed to setup.mjs (replace `install` with `uninstall` to remove).
// Keep the program free of double quotes, `$`, `!`, `%` and backslashes so that sh, PowerShell and CMD all
// pass it through unchanged.
export const WISP_SETUP_COMMAND =
	`node -e "fetch('${WISP_SCRIPT_URL}').then(r=>r.ok?r.text():Promise.reject(Error('HTTP '+r.status))).then(s=>{` +
	`const fs=require('fs'),path=require('path');` +
	`const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'synthesis-')),file=path.join(dir,'setup.mjs');` +
	`fs.writeFileSync(file,s);` +
	`const r=require('child_process').spawnSync(process.execPath,[file,...process.argv.slice(1)],{stdio:'inherit'});` +
	`process.exitCode=r.status??1;` +
	`if(process.exitCode)console.error('The script was kept at '+file);else fs.rmSync(dir,{recursive:true,force:true})` +
	`})" install`;
export const LIBCURL_URL = "https://cdn.jsdelivr.net/npm/libcurl.js@0.7.5/libcurl_full.mjs";
export const YTJS_URL = "https://cdn.jsdelivr.net/npm/youtubei.js@18.3.0/bundle/browser.js";
export const FAAD2_URL = "https://cdn.jsdelivr.net/npm/@ohrstrom/faad2-wasm@2.11.2-rc.4/faad2_wasm.mjs"; // AAC decoder (SoundCloud)
export const JSYAML_URL = "https://cdn.jsdelivr.net/npm/js-yaml@4.3.3/dist/js-yaml.mjs"; // YAML parser (word-synced lyrics)
// Every localStorage key of this extension starts with this, so that a reset can find all of them (see src/reset.js).
export const STORAGE_PREFIX = "synthesis-spicetify:";
export const CONFIG_KEY = `${STORAGE_PREFIX}config`;
// Hang protection of the network layer (see src/net/guard.js). A request that stays silent longer than this is aborted.
export const FETCH_HEADERS_TIMEOUT_MS = 30000; // until the response headers arrive
export const FETCH_STALL_TIMEOUT_MS = 30000; // a body read that waits this long for the next bytes
export const MODULE_LOAD_TIMEOUT_MS = 60000; // import() of a library from the CDN, and its WASM
export const MAX_CACHED_TRACKS = 4;
// The loading percentage in the player bar is only shown once a track has been loading for this long.
export const LOADING_PERCENT_DELAY_MS = 1500;
export const SEARCH_DEBOUNCE_MS = 700;
// The "All" page of a service is one mixed list like Spotify's own: the songs, with the other kinds of results
// mixed in. How many songs its first batch holds (it scrolls on with more songs after that):
export const ALL_PAGE_ROWS = 50;
// How many times in a row more results of a kind are taken, when a batch of songs needs more of them mixed in and
// the batches hold nothing relevant.
export const ALL_PAGE_TOPUP_ROUNDS = 3;
// How each of the other kinds is mixed into the songs. A kind listed in src/ui/search/kinds.js is mixed in only
// if it has an entry here; remove an entry to keep a kind off the "All" page. The order of KINDS decides
// which kind goes first when two of them want the same place, or tie for the top result.
//   limit      how many of its own results come before the related ones (artists) or short lists end; the rest of
//              its results follow at the same rate while the list scrolls on (more of them are loaded as needed)
//   first      after how many rows the first one is mixed in
//   gap        how many rows lie between the ones of this kind
//   relevance  "words": only results whose name has every word of the query (the rest stay on its own page)
//              "any":   whatever the service returned, in its order
//   top        whether a result of this kind may become the top result: "exact" (named like the query),
//              "prefix" (named like it, or starting with it) or null (never). The best match of all kinds wins.
//   related    how many related results are mixed in as well (artists only, see RELATED_TIMEOUT_MS)
export const ALL_PAGE_MIX = {
	playlists: { limit: 2, first: 16, gap: 12, relevance: "words", top: null },
	artists: { limit: 2, first: 10, gap: 12, relevance: "words", top: "prefix", related: 1 },
	albums: { limit: 2, first: 19, gap: 12, relevance: "words", top: null }
};
export const RELATED_TIMEOUT_MS = 4000;
// How long the merged search of every service waits for a slow one before showing what the others found.
export const EVERY_TIMEOUT_MS = 4000;
export const LOCAL_WISP_RE = /^wss?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:[/?#]|$)/;