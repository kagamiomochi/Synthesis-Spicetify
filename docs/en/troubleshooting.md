# Troubleshooting

[Back to README](../../README.md)

Run the **Connection test** in the settings first; it shows which step fails.

| Message | Likely cause and fix |
| --- | --- |
| No error, but no sound, the seek bar does not move and play / pause does nothing (sound starts only after seeking by hand) | On Linux, Spotify cannot decode local files. Install FFmpeg 4.4 (Arch: `ffmpeg4.4`) and restart Spotify. |
| `LOGIN_REQUIRED: Sign in to confirm you're not a bot` | The Wisp proxy's IP is flagged. Enable playback and set up a local Wisp server. |
| `No usable Wisp server` | If playback is enabled, start the local server. Otherwise check your network and the public Wisp URL. |
| The libcurl step fails right at the start | Spotify's CSP may be blocking WASM or the jsDelivr import. |
| `EvalError` / CSP error in the player step | Spotify blocked `eval`, which some stream URLs need. Use `visionos` only. |
| `player request failed: HTTP 400/403` or `LOGIN_REQUIRED` on a local Wisp | The client definitions are outdated. See [Updating client definitions](#updating-client-definitions). |

**Local Wisp logs:** on Linux, `journalctl --user -u synthesis-spicetify-wisp.service`. On macOS, `wisp.log` next to the wisp-js directory. On Windows there is no log file; see [Local Wisp launcher](playback.md#local-wisp-launcher).

## Updating client definitions

When YouTube changes what it accepts, the player request starts failing with `HTTP 400/403` or `LOGIN_REQUIRED` even on a local Wisp server. Update `CLIENT_DEFS` in `src/providers/youtube/audio.js` from `INNERTUBE_CLIENTS` in yt-dlp (`yt_dlp/extractor/youtube/_base.py`).
