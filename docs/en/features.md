# Features in detail

[Back to README](../../README.md)

## Restoring the last track

Spotify does not bring back a local file when it starts, so a non-Spotify track would be gone after a restart. The extension therefore remembers the track you were playing and its position (every few seconds) and puts it back at the next start: Spotify is moved onto the track's placeholder and left **paused** at the saved position. Nothing is downloaded until you press play, which then continues from that position (for a long track it can take a few seconds until the download has reached it). You can move the seek bar before pressing play.

- The saved record is replaced as soon as you play something else, and removed when you play a regular Spotify track, because Spotify restores those itself.
- Nothing is restored while playback is off, when something is already playing, or when the track's placeholder file no longer exists (for example after the automatic tidy-up of an unused file; the file of the last track is kept).
- The playlist or album the track came from is not restored: the track starts on its own, so its provider's recommendation follows it (see Autoplay).
- It can be turned off in [Settings](settings.md#settings). Turning it off deletes the saved record.

## Lyrics

While a song played with Synthesis is active, a lyrics button appears in Spotify's player bar. The lyrics show in a card of Spotify's Now Playing panel (on the right), where Spotify shows its own lyrics; the button opens that panel. The card's expand button opens the lyrics over the main view instead; **Esc**, the close button or going to another page closes that view again. Lyrics come from [LRCLIB](https://lrclib.net) and are looked up when a song starts: its title, artist and length are sent to lrclib.net then. The button is greyed out while the lookup runs and when no lyrics are found. Synced lyrics light up the line being sung and a click on a line seeks to it; lyrics without timing are shown as plain text. A result whose length differs from the song's by more than 5 seconds is not used, because it would be another version of the song, so some songs show no lyrics. Nothing is written to disk. The **Lyrics from LRCLIB** credit under the view and the card opens the record the lyrics came from in the browser. Turn it off with **Show lyrics** in the [settings](settings.md#settings).

## Showing the lyrics in Spicy Lyrics

If you use the [Spicy Lyrics](https://github.com/Spikerko/spicy-lyrics) extension, turn on **Show the lyrics in Spicy Lyrics** in the [settings](settings.md#settings) and its lyrics view draws the lyrics of the songs played with Synthesis too. The switch sits under **Show lyrics**: it is shown, and has an effect, only while that one is on. The lyrics are the ones from LRCLIB, so they are shown line by line (not word by word), and Spicy Lyrics' own lyrics library does not apply, because it looks songs up by their Spotify track ID.

- The lyrics are converted to TTML and put into Spicy Lyrics' local lyrics database under the URI of the song's placeholder. Spicy Lyrics reads that database when the song changes, so the lyrics are looked up when a song is played or queued (starting a song waits for them for 1.5 seconds at most). A queued song is therefore looked up at LRCLIB (title, artist and length) when it is queued, earlier than it would be for the lyrics button or the lyrics card, and the lyrics are written to Spicy Lyrics' database on disk; that is why it is off by default.
- Up to 12 songs are kept there at a time. What was put there is marked, and removed again when the setting is turned off or at the next start. Lyrics you uploaded yourself to the same song are never replaced.
- It writes to Spicy Lyrics' own database (IndexedDB `spicylyrics`, store `lyricsStore`) directly, which is not a documented interface, so an update of Spicy Lyrics may break it. Without Spicy Lyrics nothing happens.
- A song that Spicy Lyrics shows (its lyrics were in its database before the song started) gets no lyrics card in the Now Playing panel, and the player bar's lyrics button opens the full lyrics view of Synthesis.
- If the lyrics were not ready when the song started, Spicy Lyrics shows its "local file" notice; reopening its lyrics view finds them.

## Comments

While a YouTube Music, SoundCloud or niconico song is played with Synthesis, a comments card appears in the Now Playing panel (under the lyrics card when there is one). Internet Archive songs have none. The card starts closed, and no comment is requested until you press **Show**. Once opened, the following songs load their comments automatically until you press **Hide**. Turn the card off with **Show comments** in the [settings](settings.md#settings).

- YouTube and SoundCloud comments show the author's name and picture; **Show more** loads the next ones.
- niconico comments are sorted by playback time and scroll along with the song. The uploader's own comments are not shown.
- Clicking the time of a SoundCloud or niconico comment seeks to that position.
- A long comment is cut off after a few lines; click it to read all of it.

## Crossfade

When crossfade is turned on in Spotify's settings, the change from one Synthesis song to the next fades the old song out while the new one fades in (12 seconds at most). There is no separate setting for it.

The songs do not overlap in these cases:

- The old song has not finished downloading, or it is played through Web Audio (AAC from SoundCloud and niconico). Even if Spotify switches to the next song early, the new one starts only after the old one has ended.
- You skip the song yourself. The change is immediate.
- The next item is a regular Spotify track. The Synthesis song stops at that point.

## Equalizer

Spotify's built-in equalizer only affects Spotify's own playback, not the audio Synthesis plays itself. When Spotify's equalizer is on, Synthesis applies the same six bands and gains to its songs too. Changes in Spotify's playback settings take effect on the playing song at once, including during a crossfade and for SoundCloud and niconico songs decoded from AAC. When Spotify's equalizer is off, or the Spotify build does not provide its equalizer settings, the audio is left unchanged. Turn it off with **Follow Spotify's equalizer** in the [settings](settings.md#settings).

## Scrobbling

Turn on **Scrobble to ListenBrainz** in the [settings](settings.md#settings) and paste your user token (listenbrainz.org/settings). A song is recorded once you have really heard half of it or 4 minutes, whichever is shorter; time spent paused or loading does not count, and songs shorter than 30 seconds are skipped. A "now playing" is sent when a song starts.

- Spotify's own songs are sent too (switch: **Also scrobble Spotify's own songs**, on by default), by the same rule. Turn it off if ListenBrainz already imports your Spotify history, or they are recorded twice. A song repeated by Spotify's repeat is counted again once its position jumps back to the start.
- A listen that could not be delivered (offline, rate limit) is tried again every minute, but it is only kept in memory: closing Spotify drops it.
- If Spotify's page blocks the direct request to `api.listenbrainz.org`, the request goes through libcurl.js and the Wisp proxy instead.

## Adding missed tracks (Tune My Music)

When you move playlists to Spotify with a transfer service such as [Tune My Music](https://www.tunemymusic.com/), some tracks may not be found on Spotify. This dialog searches YouTube Music for them and adds them to a playlist. Playback has to be enabled (see [Enabling playback](../../README.md#enabling-playback)).

1. Get the CSV of the missing tracks from Tune My Music.
2. Open **Add missed tracks** in the [settings](settings.md).
3. Load the CSV (or a text file), or paste one `Artist - Title` per line.
4. Choose the target playlist and press **Search**. If the CSV names a playlist that you also have in Spotify, it is selected for you.
5. Check the results and press **Add ... selected**.

- Only results where both title and artist look right are ticked in advance. Check the ones marked "(please check)", and pick another of the candidates (up to 5) if needed.
- Tracks are added to the end of the playlist. A track that is already in it is not added again.
- The added tracks are [placeholders](playback.md#how-it-plays), so they play on this computer only.
