# Privacy and disclaimer

[Back to README](../../README.md)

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
