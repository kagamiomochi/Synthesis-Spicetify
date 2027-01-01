# Playback and local Wisp

[Back to README](../../README.md)

## How it plays

Spotify's player, queue and playlists can only hold Spotify tracks and local files. So the extension creates a **silent local file** for every track you play, queue or save (its artist and title tags are the real ones, and its album tag, `Synthesis <key>`, identifies the track) and hands it to Spotify like any local track. When Spotify starts it, the extension pauses Spotify and streams the real track instead. When the track ends, Spotify moves on to whatever follows. The displayed title, artist and cover are the file's own tags and embedded picture, so Spotify shows them everywhere like any other local track; the extension only rewrites the album text of a tracklist row, and the files and Spotify's data are not changed.

**Setup:** turning on playback also turns on Spotify's Local Files. A folder dialog asks once for the placeholder folder: choose the `Synthesis` folder in your Music folder, which `setup.mjs install` created. It holds a marker file (`.synthesis-placeholders`) with its full path, so the extension registers it as a Local Files source by itself and Spotify's own dialog is not needed. With any other folder (for example when you use the public Wisp and never ran the script), Spotify's own dialog follows and you choose the same folder there; you can also add it yourself in Spotify's settings. Allow the permission prompt if it appears again.

**Notes:**

- The files are about 2 KB per second of track length. The extension deletes unused ones automatically (see [Settings](settings.md#settings)); files used by a playlist are never deleted.
- Saved tracks only play on the PC that has the folder, not on other devices. If a placeholder file is deleted, its playlist row becomes unplayable.

## Why a local Wisp server

libcurl.js sends its traffic through a Wisp proxy. TLS is terminated inside Spotify, so the proxy only sees destination hostnames, but YouTube judges the proxy's IP address. Shared public Wisp servers run on data center IPs, which YouTube rejects. Search still works through them, playback does not. A Wisp server on your own PC uses your own IP and works. That is why playback is off by default.

## Local Wisp launcher

`setup.mjs` installs the Wisp server ([wisp-js](https://github.com/MercuryWorkshop/wisp-js), pinned version) with npm into `~/.local/share/synthesis-spicetify/wisp-js` (Windows: `%LOCALAPPDATA%\synthesis-spicetify\wisp-js`) and registers it to start at login on `127.0.0.1:6001`. The script is not needed after the install (the setup command in the extension's settings downloads it, runs it, and removes it once the install succeeded).

**Commands:** `install` and `uninstall`. `install --port N` changes the port (also set the local Wisp URL in the settings). `install` also creates the placeholder folder (`Synthesis` in your Music folder: the XDG music directory on Linux, `~/Music` on macOS, the Music known folder on Windows) with the marker file; `--folder PATH` uses another folder. `install --wisp-only` installs only the Wisp server and its autostart, without the placeholder folder (cannot be combined with `--folder`). With `--wisp-only`, `--host ADDRESS` sets the address the server listens on (default `127.0.0.1`, this machine only); `--host 0.0.0.0` lets other machines connect, so the server can be used as a public Wisp from another machine: add its URL to the Public Wisp proxies in the settings. Spotify only allows plain `ws://` to localhost, so use `wss://` (a TLS reverse proxy in front of the port). The server has no authentication, so open the port only to networks you trust. The server only accepts connections from Spotify's own page and only connects to ports 80 and 443; if you installed it with an earlier version, run `install` again to get these limits. `uninstall` keeps the folder and its files.

**What gets registered:**

| OS | Registered as | Logs |
| --- | --- | --- |
| Linux | systemd user unit `synthesis-spicetify-wisp.service` | `journalctl --user -u synthesis-spicetify-wisp.service` |
| macOS | LaunchAgent | `wisp.log` next to the wisp-js directory |
| Windows | Scheduled task that runs at login (runs without a window via `conhost.exe --headless`) | None. Run the command from `install` yourself to see errors. |

On Windows, running `install` again stops the earlier server process first and checks that the new server answers; if it does not start, `install` prints the command to run by hand.

Without systemd, `install` only installs wisp-js and prints the command to start it from your own autostart.

**Test status:** the install, the generated systemd unit and the server start were tested on Linux. The macOS and Windows autostart registration has not been tested on real machines, so treat it as experimental there. If it does not work, start the server by hand (`install` prints the command) and add that to your own autostart.
