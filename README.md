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
- Spotify's own player bar, queue, playlists, seek bar, previous / next, repeat and shuffle (see [How it plays](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/playback.md#how-it-plays))
- Restores the track you were listening to when Spotify is opened again
- Lyrics for the songs played with Synthesis, from [LRCLIB](https://lrclib.net) (a button in the player bar; synced lyrics follow the song and a click on a line seeks to it, see [Lyrics](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/features.md#lyrics))
- Shows the comments of the YouTube Music, SoundCloud and niconico songs played with Synthesis (see [Comments](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/features.md#comments))
- Crossfades between Synthesis songs, following Spotify's crossfade setting (conditions: [Crossfade](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/features.md#crossfade))
- Applies Spotify's equalizer settings to the songs played with Synthesis (see [Equalizer](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/features.md#equalizer))
- Scrobbles the songs you play to [ListenBrainz](https://listenbrainz.org/) (see [Scrobbling](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/features.md#scrobbling))
- Adds the tracks a playlist transfer (Tune My Music) could not find, searched on YouTube Music (see [Adding missed tracks](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/features.md#adding-missed-tracks-tune-my-music))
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

Playback is **off by default**. Right after installing, the extension tries once whether playback works over the public Wisp, and switches it on only if it does (the folder dialog then opens at the first play). YouTube rejects the shared public Wisp proxies, so you need to run a small proxy (Wisp) on your own PC ([details](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/playback.md#why-a-local-wisp-server)).

1. Install the requirements: [Node.js](https://nodejs.org/) 22.12+ (npm comes with it; check with `node --version`). Linux also needs systemd.

   **Linux:** Spotify needs FFmpeg 4.4 to play local files, which playback relies on (the public Wisp too). On Arch-based distributions it is not installed automatically: run `sudo pacman -S --needed ffmpeg4.4`, then restart Spotify. The regular `ffmpeg` package is not a substitute.
2. In Spotify, open the settings and turn on **Enable playback**. The extension shows the setup steps (a one-line command that works on Linux, macOS and Windows with PowerShell 7+ or CMD) and checks the connection. Playback is enabled once the check succeeds.

   Or install by hand: clone this repository and run

   ```sh
   node setup.mjs install
   ```

3. To remove it, run the same command with `uninstall`.

The server starts at login. The Node.js path is recorded at install time, so run `install` again after moving or replacing Node.js.
More options and details: [Local Wisp launcher](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/playback.md#local-wisp-launcher).

> When you turn on **Enable playback**, the extension first checks whether playback works over the public Wisp and the local Wisp at the same time. The public one is often blocked, but if it works, playback is enabled without a local server. If neither works, the setup steps of the local server are shown.

## Usage

1. **Search for songs**: enter a song title, artist name, album name, etc. in the search bar.
2. **Choose a provider**: pick where to search from the available music providers.
3. **Play**: select a song in the results and it starts playing.
4. **Enjoy**: songs that do not exist on Spotify can be played through the supported providers.

## Documentation

- [Features in detail](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/features.md)
- [Playback and local Wisp](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/playback.md)
- [Settings](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/settings.md)
- [Troubleshooting](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/troubleshooting.md)
- [Privacy and disclaimer](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/privacy.md)
- [Contributing](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/CONTRIBUTING.md)

## Troubleshooting

Run the **Connection test** in the settings first. Common messages and fixes: [Troubleshooting](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/troubleshooting.md)

## Disclaimer

- This extension uses unofficial YouTube and SoundCloud APIs and may violate their Terms of Service (SoundCloud's API terms also forbid mixing its tracks with other services). Use it at your own risk.
- Not affiliated with Spotify, Google, YouTube, SoundCloud or niconico.

Details: [Privacy and disclaimer](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/en/privacy.md)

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
