# Settings

[Back to README](../../README.md)

Open the profile menu in Spotify and choose "Synthesis Spicetify settings". Changes take effect immediately.

| Setting | Description |
| --- | --- |
| **Enable playback** | Off by default. Turning it on shows the setup steps and checks `ws://localhost:6001/`. Turning it off stops the current track. |
| **Autoplay** | When a track played from search ends (or you press Next), play the next recommendation from its service. Does not affect playlists or the queue. On by default. |
| **Restore the last track** | At startup, put the track that was playing last back, paused at its saved position. Turning it off deletes the saved record. On by default. See [Restoring the last track](features.md#restoring-the-last-track). |
| **Recommendations on the home page** | On by default. Shows recommended songs that Spotify does not have on Spotify's home page, found from your Liked Songs and the songs you played or saved with Synthesis. Only shown while playback is enabled. Refresh can be pressed again 30 seconds after the last look-up has finished. See [Privacy and disclaimer](privacy.md#privacy-and-disclaimer) for what it stores and which Spotify interfaces it reads. |
| **Follow Spotify's equalizer** | On by default. Applies the equalizer from Spotify's playback settings to the songs played with Synthesis (see [Equalizer](features.md#equalizer)). |
| **Show videos** | Off by default. Shows the video of a YouTube or niconico track in the Now Playing panel, in step with the audio (480p at most; extra bandwidth). Still-picture "art tracks" get none. |
| **Convert niconico videos** | Off by default. Spotify has no H.264 decoder, so niconico's video is converted to VP8 on your PC with [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) (`@ffmpeg/core` 0.12.10, about 32 MB from jsDelivr). Uses the CPU. |
| **Show lyrics** | On by default. Adds the lyrics button to the player bar for songs played with Synthesis. See [Lyrics](features.md#lyrics). |
| **Show comments** | On by default. Shows the comments of a YouTube Music, SoundCloud or niconico song in a card of the Now Playing panel, under the lyrics card. No comment is requested until the card is opened. See [Comments](features.md#comments). |
| **Scrobble to ListenBrainz** | Off by default. Needs your ListenBrainz user token; Spotify's own songs have their own switch; **Check token** tells whether it is valid. See [Scrobbling](features.md#scrobbling). |
| **Tidy up placeholders automatically** | Shortly after startup, delete placeholder files older than 24 hours that no playlist or queue uses. **Tidy up now** deletes all unused placeholders regardless of age. On by default. |
| **Add missed tracks** | A button that adds the tracks a transfer could not find to a playlist. See [Adding missed tracks](features.md#adding-missed-tracks-tune-my-music). |
| **Public Wisp proxies** | One per line, tried in order. Default: `wss://wisp.mercurywork.shop/`. While playback is enabled, the local server `ws://localhost:6001/` is tried first. |
| **Connection test** | Runs the whole chain (libcurl, session, search, player request, audio download) and prints each step's result. The results are also written to the extension log, so **Copy log** copies them together with the setup and the log. |
| **Clear audio cache** | Frees the downloaded audio (the last few tracks are cached in memory). |
| **Reset everything** | Erases everything the extension stored (settings, the info of songs saved to playlists, the last played song, the home-page look-up cache, the SoundCloud client_id, the remembered placeholder folder), takes the lyrics it handed to Spicy Lyrics back out, and reloads Spotify. This returns it to the state right after installing, but Spotify's own Local Files registration, the contents of your playlists and the placeholder files in the folder are left alone. Click twice to confirm. |
