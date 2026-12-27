# Security policy

## Supported versions

Only the latest release receives fixes.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use **Report a vulnerability** on the Security tab of this repository, so that the report stays private until it is fixed.

## What to know about the design

- **Local Wisp server.** `setup.mjs install --wisp-only --host 0.0.0.0` makes the Wisp proxy reachable from other machines. The server has no authentication, so open the port only to networks you trust (see the README).
- **Who can use the proxy.** The server only accepts WebSocket connections whose `Origin` is Spotify's (`https://xpui.app.spotify.com`), and only opens TCP connections to ports 80 and 443. This stops web pages in a browser from using it. It is not authentication: a program outside a browser can send any `Origin`. Servers installed with an older `setup.mjs` have neither limit until `install` is run again.
- **Code run from YouTube.** For clients that need deciphering, youtubei.js evaluates code taken from YouTube's player script inside Spotify's page, with the same access as the extension.
- **Stored secrets.** The ListenBrainz user token is kept in the browser's local storage of Spotify's client, with the other settings. It is only sent to `api.listenbrainz.org`.
- **Third-party code.** libcurl.js, youtubei.js and faad2-wasm are loaded from jsDelivr at pinned versions, and the Wisp server is installed with npm at a pinned version. A compromise of those packages or of the CDN would affect the extension.
- **Unofficial interfaces.** The extension relies on undocumented YouTube, SoundCloud, niconico and Spotify interfaces, which can change without notice.
