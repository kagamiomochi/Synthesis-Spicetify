# Contributing

[Back to README](./README.md)

## How it works

| Part | Library |
| --- | --- |
| YouTube Music search | [YouTube.js](https://github.com/LuanRT/YouTube.js) (youtubei.js) |
| Requests that bypass CORS | [libcurl.js](https://github.com/ading2210/libcurl.js) (WASM libcurl) over a Wisp WebSocket proxy |
| Playback | Chunks are appended to a `MediaSource` while downloading; the finished `Blob` is cached (last few tracks, in memory) and used as the fallback |

The libraries are loaded from jsDelivr on first use (pinned: libcurl.js 0.7.5, youtubei.js 18.3.0, `@ohrstrom/faad2-wasm` 2.11.2-rc.4, js-yaml 4.3.3).

The YouTube player request (client definitions, headers, cookies) is built the way yt-dlp does it, because the request shape YouTube.js sends for app clients is currently rejected with "Sign in to confirm you're not a bot".

**Providers.** Everything that belongs to one music service sits behind the `providers` registry in `src/providers/index.js` (search, audio download, the service page, cover helpers, connection test steps). The rest of the extension only talks to that interface, so a new service is one more provider entry. The interface is described in the comment above the registry.

A placeholder's artist and title tags are the real ones. Its album tag is its identity: `Synthesis <key>`, where the key is the track ID with the service tag in front of it (`sc.123`; YouTube has no tag, so its key is the bare video ID). The album tag is unique per track, so `spotify:local:` URIs never clash.

`synthesis-spicetify.js` is generated: the source is in `src/` (ES modules) and [esbuild](https://esbuild.github.io/) bundles it into the single file that Spicetify and the Marketplace load. Edit `src/`, then run:

```sh
npm install     # once
npm run build   # writes synthesis-spicetify.js (commit it together with src/)
npm run apply   # build, copy into Extensions, register it in the config if needed, then `spicetify apply`
npm run lint
npm test         # the unit tests (Node's built-in test runner)
npm run check   # lint, tests and build, then fails if the committed synthesis-spicetify.js is out of date (what CI runs)
```

`npm run watch` rebuilds on every change. CI fails when the committed `synthesis-spicetify.js` differs from what `npm run build` produces.

| Path | Contents |
| --- | --- |
| `src/main.js`, `boot.js`, `app.js` | Entry point, waiting for Spicetify, startup order |
| `src/providers/` | The provider registry; `youtube/`, `soundcloud/`, `niconico/` and `archive/` |
| `src/net/` | libcurl.js and the Wisp connection |
| `src/playback/` | Audio cache, MSE / PCM streaming, playback control, autoplay, crossfade |
| `src/comments/` | The comments card of the Now Playing panel (fetched by each provider in `src/providers/`) |
| `src/scrobble/` | ListenBrainz client and the scrobbler (what counts as a listen) |
| `src/placeholders/` | Silent local files: tags, MP3, folder, cleanup, playlist picker |
| `src/handoff/` | Handing placeholders to Spotify and taking over when they start |
| `src/home/` | Recommendations on the home page (picking songs Spotify does not have) |
| `src/lyrics/` | Lyrics: LRCLIB lookup, LRC parser, the lyrics card and the expanded view |
| `src/display/` | The real album name in Spotify's rows |
| `src/video/` | The video card of the Now Playing panel and niconico conversion |
| `src/import/` | Filling a playlist with tracks a transfer could not find |
| `src/ui/` | Search page, player bar, settings, styles |
| `src/i18n/` | Strings (`ja.js`, `en.js`) |

Releases: every push to `main` runs the release workflow. [semantic-release](https://github.com/semantic-release/semantic-release) picks the next version from the commit messages ([Conventional Commits](https://www.conventionalcommits.org/)), commits the new `VERSION` and the rebuilt bundle to `main`, and creates the tag and the GitHub Release. Do not tag by hand.

## Pull requests

- Write commit messages in the [Conventional Commits](https://www.conventionalcommits.org/) form; the release version is picked from them.
- Run `npm run check` before opening a pull request, and commit the rebuilt `synthesis-spicetify.js` together with `src/`.
