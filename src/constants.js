// Version, URLs and numeric limits shared across the extension.

/* VERSION */ export const VERSION = "v0.8.0";
// The setup script is taken from main: a release tag can predate the file and then the URL is a 404.
const WISP_SCRIPT_URL = "https://raw.githubusercontent.com/kagamiomochi/Synthesis-Spicetify/main/setup-wisp.mjs";
// One command for Linux, macOS and Windows (PowerShell 7+ or CMD). Node.js is a requirement anyway, so it does
// the download: `curl` is an Invoke-WebRequest alias in PowerShell and `curl.exe` does not exist elsewhere.
// Keep it free of double quotes, `$`, `!` and `%` so that sh, PowerShell and CMD all pass it through unchanged.
export const WISP_SETUP_COMMAND =
	`node -e "fetch('${WISP_SCRIPT_URL}').then(r=>r.ok?r.text():Promise.reject(Error('HTTP '+r.status)))` +
	`.then(s=>require('fs').writeFileSync('setup-wisp.mjs',s))" && node setup-wisp.mjs install`;
export const LIBCURL_URL = "https://cdn.jsdelivr.net/npm/libcurl.js@0.7.5/libcurl_full.mjs";
export const YTJS_URL = "https://cdn.jsdelivr.net/npm/youtubei.js@18.3.0/bundle/browser.js";
export const FAAD2_URL = "https://cdn.jsdelivr.net/npm/@ohrstrom/faad2-wasm@2.11.2-rc.4/faad2_wasm.mjs"; // AAC decoder (SoundCloud)
export const CONFIG_KEY = "synthesis-spicetify:config";
export const MAX_CACHED_TRACKS = 4;
export const SEARCH_DEBOUNCE_MS = 700;
// The "All" page of a service is one mixed list like Spotify's own: how many rows it holds in total, and how
// many artists may be mixed in besides the top result (those matching the query, and those related to the top artist).
export const ALL_PAGE_ROWS = 50;
// Where the first artist is mixed in (after this many rows), and how many rows lie between the artists.
export const ALL_PAGE_FIRST_ARTIST = 10;
export const ALL_PAGE_ARTIST_GAP = 12;
export const ALL_PAGE_ARTISTS = 2;
export const ALL_PAGE_RELATED = 1;
export const RELATED_TIMEOUT_MS = 4000;
export const LOCAL_WISP_RE = /^wss?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:[/?#]|$)/;