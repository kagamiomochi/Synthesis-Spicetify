<div align="center">
  <h1>Synthesis Spicetify</h1>
  <p>Transcending all musical boundaries.</p>
  <img src="./logo.png" alt="logo" width="300">

  A [Spicetify](https://spicetify.app/) extension that lets you play music beyond the limits of Spotify's catalog.

  ![GitHub Tag](https://img.shields.io/github/v/tag/kagamiomochi/Synthesis-Spicetify?sort=semver&style=for-the-badge&label=Latest%20Version)

  English | [日本語](./README.ja.md)
</div>


## Features

- Search results get extra tabs: "Spotify", "YouTube Music", "SoundCloud", "niconico" and "Internet Archive" (experimental; music collections only, not part of the "All services" tab)
- Play, play next, add to queue, or save to a Spotify playlist
- Spotify's own player bar, queue, playlists, seek bar, previous / next, repeat and shuffle (see [How it plays](#how-it-plays))
- Restores the track you were listening to when Spotify is opened again
- Lyrics for the songs played with Synthesis, from [LRCLIB](https://lrclib.net) (a button in the player bar; synced lyrics follow the song and a click on a line seeks to it, see [Lyrics](#lyrics))
- Shows the comments of the YouTube Music, SoundCloud and niconico songs played with Synthesis (see [Comments](#comments))
- Crossfades between Synthesis songs, following Spotify's crossfade setting (conditions: [Crossfade](#crossfade))
- Scrobbles the songs you play to [ListenBrainz](https://listenbrainz.org/) (see [Scrobbling](#scrobbling))
- Playback is opt-in. While it is off you can still search and open results in the browser (see [Enabling playback](#enabling-playback))

## Installation

**Marketplace:** open the Spicetify Marketplace in Spotify, search for "Synthesis Spicetify" and install it.

Or

**Manual:** copy `synthesis-spicetify.js` into the Spicetify `Extensions` folder, then run:

```sh
spicetify config extensions synthesis-spicetify.js
spicetify apply
```

## Enabling playback

Playback is **off by default**. Right after installing, the extension tries once whether playback works over the public Wisp, and switches it on only if it does (the folder dialog then opens at the first play). YouTube rejects the shared public Wisp proxies, so you need to run a small proxy (Wisp) on your own PC ([details](#why-a-local-wisp-server)).

1. Install the requirements: [Node.js](https://nodejs.org/) 22.12+ (npm comes with it; check with `node --version`). Linux also needs systemd.

   **Linux:** Spotify needs FFmpeg 4.4 to play local files, which playback relies on (the public Wisp too). On Arch-based distributions it is not installed automatically: run `sudo pacman -S --needed ffmpeg4.4`, then restart Spotify. The regular `ffmpeg` package is not a substitute.
2. In Spotify, open the settings and turn on **Enable playback**. The extension shows the setup steps (a one-line command that works on Linux, macOS and Windows with PowerShell 7+ or CMD) and checks the connection. Playback is enabled once the check succeeds.

   Or install by hand: clone this repository and run

   ```sh
   node setup.mjs install
   ```

3. To remove it, run the same command with `uninstall`.

The server starts at login. The Node.js path is recorded at install time, so run `install` again after moving or replacing Node.js.
More options and details: [Local Wisp launcher](#local-wisp-launcher).

> When you turn on **Enable playback**, the extension first checks whether playback works over the public Wisp and the local Wisp at the same time. The public one is often blocked, but if it works, playback is enabled without a local server. If neither works, the setup steps of the local server are shown.

## Usage

1. **Search for songs**: enter a song title, artist name, album name, etc. in the search bar.
2. **Choose a provider**: pick where to search from the available music providers.
3. **Play**: select a song in the results and it starts playing.
4. **Enjoy**: songs that do not exist on Spotify can be played through the supported providers.

### Restoring the last track

Spotify does not bring back a local file when it starts, so a non-Spotify track would be gone after a restart. The extension therefore remembers the track you were playing and its position (every few seconds) and puts it back at the next start: Spotify is moved onto the track's placeholder and left **paused** at the saved position. Nothing is downloaded until you press play, which then continues from that position (for a long track it can take a few seconds until the download has reached it). You can move the seek bar before pressing play.

- The saved record is replaced as soon as you play something else, and removed when you play a regular Spotify track, because Spotify restores those itself.
- Nothing is restored while playback is off, when something is already playing, or when the track's placeholder file no longer exists (for example after the automatic tidy-up of an unused file; the file of the last track is kept).
- The playlist or album the track came from is not restored: the track starts on its own, so its provider's recommendation follows it (see Autoplay).
- It can be turned off in [Settings](#settings). Turning it off deletes the saved record.

### Lyrics

While a song played with Synthesis is active, a lyrics button appears in Spotify's player bar. The lyrics show in a card of Spotify's Now Playing panel (on the right), where Spotify shows its own lyrics; the button opens that panel. The card's expand button opens the lyrics over the main view instead; **Esc**, the close button or going to another page closes that view again. Lyrics come from [LRCLIB](https://lrclib.net) and are looked up when a song starts: its title, artist and length are sent to lrclib.net then. The button is greyed out while the lookup runs and when no lyrics are found. Synced lyrics light up the line being sung and a click on a line seeks to it; lyrics without timing are shown as plain text. A result whose length differs from the song's by more than 5 seconds is not used, because it would be another version of the song, so some songs show no lyrics. Nothing is written to disk. Turn it off with **Show lyrics** in the [settings](#settings).

#### Showing the lyrics in Spicy Lyrics

If you use the [Spicy Lyrics](https://github.com/Spikerko/spicy-lyrics) extension, turn on **Show the lyrics in Spicy Lyrics** in the [settings](#settings) and its lyrics view draws the lyrics of the songs played with Synthesis too. The switch sits under **Show lyrics**: it is shown, and has an effect, only while that one is on. The lyrics are the ones from LRCLIB, so they are shown line by line (not word by word), and Spicy Lyrics' own lyrics library does not apply, because it looks songs up by their Spotify track ID.

- The lyrics are converted to TTML and put into Spicy Lyrics' local lyrics database under the URI of the song's placeholder. Spicy Lyrics reads that database when the song changes, so the lyrics are looked up when a song is played or queued (starting a song waits for them for 1.5 seconds at most). A queued song is therefore looked up at LRCLIB (title, artist and length) when it is queued, earlier than it would be for the lyrics button or the lyrics card, and the lyrics are written to Spicy Lyrics' database on disk; that is why it is off by default.
- Up to 12 songs are kept there at a time. What was put there is marked, and removed again when the setting is turned off or at the next start. Lyrics you uploaded yourself to the same song are never replaced.
- It writes to Spicy Lyrics' own database (IndexedDB `spicylyrics`, store `lyricsStore`) directly, which is not a documented interface, so an update of Spicy Lyrics may break it. Without Spicy Lyrics nothing happens.
- A song that Spicy Lyrics shows (its lyrics were in its database before the song started) gets no lyrics card in the Now Playing panel, and the player bar's lyrics button opens the full lyrics view of Synthesis.
- If the lyrics were not ready when the song started, Spicy Lyrics shows its "local file" notice; reopening its lyrics view finds them.

### Comments

While a YouTube Music, SoundCloud or niconico song is played with Synthesis, a comments card appears in the Now Playing panel (under the lyrics card when there is one). Internet Archive songs have none. The card starts closed, and no comment is requested until you press **Show**. Once opened, the following songs load their comments automatically until you press **Hide**.

- YouTube and SoundCloud comments show the author's name and picture; **Show more** loads the next ones.
- niconico comments are sorted by playback time and scroll along with the song. The uploader's own comments are not shown.
- Clicking the time of a SoundCloud or niconico comment seeks to that position.
- A long comment is cut off after a few lines; click it to read all of it.

### Crossfade

When crossfade is turned on in Spotify's settings, the change from one Synthesis song to the next fades the old song out while the new one fades in (12 seconds at most). There is no separate setting for it.

The songs do not overlap in these cases:

- The old song has not finished downloading, or it is played through Web Audio (AAC from SoundCloud and niconico). Even if Spotify switches to the next song early, the new one starts only after the old one has ended.
- You skip the song yourself. The change is immediate.
- The next item is a regular Spotify track. The Synthesis song stops at that point.

### Scrobbling

Turn on **Scrobble to ListenBrainz** in the [settings](#settings) and paste your user token (listenbrainz.org/settings). A song is recorded once you have really heard half of it or 4 minutes, whichever is shorter; time spent paused or loading does not count, and songs shorter than 30 seconds are skipped. A "now playing" is sent when a song starts.

- Spotify's own songs are sent too (switch: **Also scrobble Spotify's own songs**, on by default), by the same rule. Turn it off if ListenBrainz already imports your Spotify history, or they are recorded twice. A song repeated by Spotify's repeat is counted again once its position jumps back to the start.
- A listen that could not be delivered (offline, rate limit) is tried again every minute, but it is only kept in memory: closing Spotify drops it.
- If Spotify's page blocks the direct request to `api.listenbrainz.org`, the request goes through libcurl.js and the Wisp proxy instead.

### How it plays

Spotify's player, queue and playlists can only hold Spotify tracks and local files. So the extension creates a **silent local file** for every track you play, queue or save (its artist and title tags are the real ones, and its album tag, `Synthesis <key>`, identifies the track) and hands it to Spotify like any local track. When Spotify starts it, the extension pauses Spotify and streams the real track instead. When the track ends, Spotify moves on to whatever follows. The displayed title, artist and cover are the file's own tags and embedded picture, so Spotify shows them everywhere like any other local track; the extension only rewrites the album text of a tracklist row, and the files and Spotify's data are not changed.

**Setup:** turning on playback also turns on Spotify's Local Files. A folder dialog asks once for the placeholder folder: choose the `Synthesis` folder in your Music folder, which `setup.mjs install` created. It holds a marker file (`.synthesis-placeholders`) with its full path, so the extension registers it as a Local Files source by itself and Spotify's own dialog is not needed. With any other folder (for example when you use the public Wisp and never ran the script), Spotify's own dialog follows and you choose the same folder there; you can also add it yourself in Spotify's settings. Allow the permission prompt if it appears again.

**Notes:**

- The files are about 2 KB per second of track length. The extension deletes unused ones automatically (see [Settings](#settings)); files used by a playlist are never deleted.
- Saved tracks only play on the PC that has the folder, not on other devices. If a placeholder file is deleted, its playlist row becomes unplayable.

## Settings

Open the profile menu in Spotify and choose "Synthesis Spicetify settings". Changes take effect immediately.

| Setting | Description |
| --- | --- |
| **Enable playback** | Off by default. Turning it on shows the setup steps and checks `ws://localhost:6001/`. Turning it off stops the current track. |
| **Autoplay** | When a track played from search ends (or you press Next), play the next recommendation from its service. Does not affect playlists or the queue. On by default. |
| **Restore the last track** | At startup, put the track that was playing last back, paused at its saved position. Turning it off deletes the saved record. On by default. See [Restoring the last track](#restoring-the-last-track). |
| **Recommendations on the home page** | On by default. Shows recommended songs that Spotify does not have on Spotify's home page, found from your Liked Songs and the songs you played or saved with Synthesis. Only shown while playback is enabled. Refresh can be pressed again 30 seconds after the last look-up has finished. See [Privacy and disclaimer](#privacy-and-disclaimer) for what it stores and which Spotify interfaces it reads. |
| **Show videos** | Off by default. Shows the video of a YouTube or niconico track in the Now Playing panel, in step with the audio (480p at most; extra bandwidth). Still-picture "art tracks" get none. |
| **Convert niconico videos** | Off by default. Spotify has no H.264 decoder, so niconico's video is converted to VP8 on your PC with [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) (`@ffmpeg/core` 0.12.10, about 32 MB from jsDelivr). Uses the CPU. |
| **Show lyrics** | On by default. Adds the lyrics button to the player bar for songs played with Synthesis. See [Lyrics](#lyrics). |
| **Scrobble to ListenBrainz** | Off by default. Needs your ListenBrainz user token; Spotify's own songs have their own switch; **Check token** tells whether it is valid. See [Scrobbling](#scrobbling). |
| **Tidy up placeholders automatically** | Shortly after startup, delete placeholder files older than 24 hours that no playlist or queue uses. **Tidy up now** deletes all unused placeholders regardless of age. On by default. |
| **Public Wisp proxies** | One per line, tried in order. Default: `wss://wisp.mercurywork.shop/`. While playback is enabled, the local server `ws://localhost:6001/` is tried first. |
| **Connection test** | Runs the whole chain (libcurl, session, search, player request, audio download) and prints each step's result. |
| **Clear audio cache** | Frees the downloaded audio (the last few tracks are cached in memory). |
| **Reset everything** | Erases everything the extension stored (settings, the info of songs saved to playlists, the last played song, the home-page look-up cache, the SoundCloud client_id, the remembered placeholder folder), takes the lyrics it handed to Spicy Lyrics back out, and reloads Spotify. This returns it to the state right after installing, but Spotify's own Local Files registration, the contents of your playlists and the placeholder files in the folder are left alone. Click twice to confirm. |

## Troubleshooting

Run the **Connection test** in the settings first; it shows which step fails.

| Message | Likely cause and fix |
| --- | --- |
| No error, but no sound, the seek bar does not move and play / pause does nothing (sound starts only after seeking by hand) | On Linux, Spotify cannot decode local files. Install FFmpeg 4.4 (Arch: `ffmpeg4.4`) and restart Spotify. |
| `LOGIN_REQUIRED: Sign in to confirm you're not a bot` | The Wisp proxy's IP is flagged. Enable playback and set up a local Wisp server. |
| `No usable Wisp server` | If playback is enabled, start the local server. Otherwise check your network and the public Wisp URL. |
| The libcurl step fails right at the start | Spotify's CSP may be blocking WASM or the jsDelivr import. |
| `EvalError` / CSP error in the player step | Spotify blocked `eval`, which some stream URLs need. Use `visionos` only. |
| `player request failed: HTTP 400/403` or `LOGIN_REQUIRED` on a local Wisp | The client definitions are outdated. See [Updating client definitions](#updating-client-definitions). |

**Local Wisp logs:** on Linux, `journalctl --user -u synthesis-spicetify-wisp.service`. On macOS, `wisp.log` next to the wisp-js directory. On Windows there is no log file; see [Local Wisp launcher](#local-wisp-launcher).

## Privacy and disclaimer

- Requests go through a Wisp proxy. Until you enable playback this is a shared public server, which sees the hostnames you connect to (TLS is terminated inside Spotify). With a local server it is your own machine.
- YouTube session cookies are kept in memory only.
- The last track (its service, ID, title, artists, album, cover URL, placeholder URI and position) is kept in the browser's local storage so it can be restored at the next start. It stays on your PC, and is deleted when you turn off "Restore the last track".
- The ListenBrainz user token is kept in the browser's local storage with the other settings, and is deleted by "Reset everything". It only goes to `api.listenbrainz.org`. Each recorded song sends its artist, title, album, length and its page URL on the service.
- SoundCloud's `client_id` is read from soundcloud.com's own scripts and cached in the browser's local storage. It is public and not tied to you.
- The home page recommendations remember whether Spotify has a song, so that it is not asked again at every start: the service and ID of up to 3,000 recommended songs, with the answer and when it was asked, in the browser's local storage (`synthesis-spicetify:on-spotify`). A song that Spotify has is remembered for 30 days, one that it lacks for 3 days. It stays on your PC and is removed by **Reset everything**.
- The home page recommendations read your Liked Songs through Spotify's own client (`Spicetify.Platform.LibraryAPI`) and look songs up with its search (`Spicetify.GraphQL`), not through `api.spotify.com`. These are not documented interfaces, so a Spotify update may break them; the recommendations are then empty, and nothing else is affected.
- This extension uses unofficial YouTube and SoundCloud APIs and may violate their Terms of Service (SoundCloud's API terms also forbid mixing its tracks with other services). Use it at your own risk.
- Only tracks SoundCloud offers in full are shown. Previews, Go+ and encrypted streams are skipped.
- SoundCloud serves AAC only, which the Chromium inside Spotify cannot decode. The extension decodes it with [FAAD2](https://github.com/knik0/faad2) compiled to WebAssembly (`@ohrstrom/faad2-wasm`, loaded from jsDelivr) and plays it through Web Audio while the rest is still downloading, so a track starts after its first ~10 seconds of audio. If Web Audio cannot start, the track is played as a WAV file once fully decoded, which takes a few seconds.
- niconico search uses the same unofficial real-time endpoints (`nvapi.nicovideo.jp`) as the website, not the Snapshot Search API (which lags behind). Playback goes through the guest DMS stream: AES-128 encrypted fMP4 AAC, decrypted and decoded in the page like SoundCloud's AAC. Paid, members-only and region-restricted videos cannot be played.
- Not affiliated with Spotify, Google, YouTube, SoundCloud or niconico.

## Technical details

### How it works

| Part | Library |
| --- | --- |
| YouTube Music search | [YouTube.js](https://github.com/LuanRT/YouTube.js) (youtubei.js) |
| Requests that bypass CORS | [libcurl.js](https://github.com/ading2210/libcurl.js) (WASM libcurl) over a Wisp WebSocket proxy |
| Playback | Chunks are appended to a `MediaSource` while downloading; the finished `Blob` is cached (last few tracks, in memory) and used as the fallback |

The libraries are loaded from jsDelivr on first use (pinned: libcurl.js 0.7.5, youtubei.js 18.3.0, `@ohrstrom/faad2-wasm` 2.11.2-rc.4, js-yaml 4.1.1).

The YouTube player request (client definitions, headers, cookies) is built the way yt-dlp does it, because the request shape YouTube.js sends for app clients is currently rejected with "Sign in to confirm you're not a bot".

**Providers.** Everything that belongs to one music service sits behind the `providers` registry in `src/providers/index.js` (search, audio download, the service page, cover helpers, connection test steps). The rest of the extension only talks to that interface, so a new service is one more provider entry. The interface is described in the comment above the registry.

A placeholder's artist and title tags are the real ones. Its album tag is its identity: `Synthesis <key>`, where the key is the track ID with the service tag in front of it (`sc.123`; YouTube has no tag, so its key is the bare video ID). The album tag is unique per track, so `spotify:local:` URIs never clash.

### Why a local Wisp server

libcurl.js sends its traffic through a Wisp proxy. TLS is terminated inside Spotify, so the proxy only sees destination hostnames, but YouTube judges the proxy's IP address. Shared public Wisp servers run on data center IPs, which YouTube rejects. Search still works through them, playback does not. A Wisp server on your own PC uses your own IP and works. That is why playback is off by default.

### Local Wisp launcher

`setup.mjs` installs the Wisp server ([wisp-js](https://github.com/MercuryWorkshop/wisp-js), pinned version) with npm into `~/.local/share/synthesis-spicetify/wisp-js` (Windows: `%LOCALAPPDATA%\synthesis-spicetify\wisp-js`) and registers it to start at login on `127.0.0.1:6001`. The script is not needed after the install (the setup command in the extension's settings downloads it, runs it, and removes it once the install succeeded).

**Commands:** `install` and `uninstall`. `install --port N` changes the port (also set the local Wisp URL in the settings). `install` also creates the placeholder folder (`Synthesis` in your Music folder: the XDG music directory on Linux, `~/Music` on macOS, the Music known folder on Windows) with the marker file; `--folder PATH` uses another folder. `install --wisp-only` installs only the Wisp server and its autostart, without the placeholder folder (cannot be combined with `--folder`). With `--wisp-only`, `--host ADDRESS` sets the address the server listens on (default `127.0.0.1`, this machine only); `--host 0.0.0.0` lets other machines connect, so the server can be used as a public Wisp from another machine: add its URL to the Public Wisp proxies in the settings. Spotify only allows plain `ws://` to localhost, so use `wss://` (a TLS reverse proxy in front of the port). The server has no authentication, so open the port only to networks you trust. The server only accepts connections from Spotify's own page and only connects to ports 80 and 443; if you installed it with an earlier version, run `install` again to get these limits. `uninstall` keeps the folder and its files.

**What gets registered:**

| OS | Registered as | Logs |
| --- | --- | --- |
| Linux | systemd user unit `synthesis-spicetify-wisp.service` | `journalctl --user -u synthesis-spicetify-wisp.service` |
| macOS | LaunchAgent | `wisp.log` next to the wisp-js directory |
| Windows | Scheduled task that runs at login (runs without a window via `conhost.exe --headless`) | None. Run the command from `install` yourself to see errors. |

Without systemd, `install` only installs wisp-js and prints the command to start it from your own autostart.

**Test status:** the install, the generated systemd unit and the server start were tested on Linux. The macOS and Windows autostart registration has not been tested on real machines, so treat it as experimental there. If it does not work, start the server by hand (`install` prints the command) and add that to your own autostart.

### Updating client definitions

When YouTube changes what it accepts, the player request starts failing with `HTTP 400/403` or `LOGIN_REQUIRED` even on a local Wisp server. Update `CLIENT_DEFS` in `src/providers/youtube/audio.js` from `INNERTUBE_CLIENTS` in yt-dlp (`yt_dlp/extractor/youtube/_base.py`).

## Development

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
| `src/providers/` | The provider registry; `youtube/`, `soundcloud/` and `niconico/` |
| `src/net/` | libcurl.js and the Wisp connection |
| `src/playback/` | Audio cache, MSE / PCM streaming, playback control, autoplay, crossfade |
| `src/comments/` | The comments card of the Now Playing panel (fetched by each provider in `src/providers/`) |
| `src/scrobble/` | ListenBrainz client and the scrobbler (what counts as a listen) |
| `src/placeholders/` | Silent local files: tags, MP3, folder, cleanup, playlist picker |
| `src/handoff/` | Handing placeholders to Spotify and taking over when they start |
| `src/home/` | Recommendations on the home page (picking songs Spotify does not have) |
| `src/lyrics/` | Lyrics: LRCLIB lookup, LRC parser, the lyrics card and the expanded view |
| `src/display/` | The real album name in Spotify's rows |
| `src/ui/` | Search page, player bar, settings, styles |
| `src/i18n/` | Strings (`ja.js`, `en.js`) |

Releases: every push to `main` runs the release workflow. [semantic-release](https://github.com/semantic-release/semantic-release) picks the next version from the commit messages ([Conventional Commits](https://www.conventionalcommits.org/)), commits the new `VERSION` and the rebuilt bundle to `main`, and creates the tag and the GitHub Release. Do not tag by hand.

## Credits

- [YouTube.js](https://github.com/LuanRT/YouTube.js) by LuanRT — MIT
- [libcurl.js](https://github.com/ading2210/libcurl.js) by ading2210 — LGPL-3.0-or-later
- [wisp-js](https://github.com/MercuryWorkshop/wisp-js) by MercuryWorkshop (the local Wisp server) — LGPL-3.0-or-later
- [faad2-wasm](https://github.com/ohrstrom/faad2-wasm) by Jonas Ohrstrom — AGPL-3.0-or-later according to its `LICENSE` file (`package.json` says LGPL-3.0-or-later)
- [FAAD2](https://github.com/knik0/faad2) — GPL-2.0-or-later. Code from FAAD2 is copyright (c) Nero AG, www.nero.com
- [js-yaml](https://github.com/nodeca/js-yaml) — MIT
- [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) (`@ffmpeg/core`) — GPL-2.0-or-later
- [yt-dlp](https://github.com/yt-dlp/yt-dlp), whose client definitions are the reference for the player request — Unlicense
- [LRCLIB](https://lrclib.net) (lyrics)

## License

Synthesis Spicetify is licensed under the [GNU General Public License v3.0 only](./LICENSE) (`GPL-3.0-only`).
The libraries above are not included in this repository; they are downloaded at run time or at setup, under their own licenses.
