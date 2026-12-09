// Niconico: steps of the connection test.

import { config } from "../../config.js";
import { createPartLoader, niconicoOpenSession, niconicoReadPlaylist } from "./stream.js";
import { niconicoSearch } from "./search.js";

// The Niconico steps of the connection test: the real time search, then the session, the playlist and the first
// decrypted bytes of a stream.
export async function niconicoDiagnose(log, step) {
	let tracks = [];
	if (!(await step("niconico search (nvapi)", async () => {
		tracks = await niconicoSearch("初音ミク", 3);
		if (!tracks.length) throw new Error("0 results");
		return `${tracks.length} results, first: ${tracks[0].id}`;
	}))) return;

	if (!config.playbackEnabled) {
		log("Playback is disabled, so the niconico stream steps are skipped.");
		return;
	}
	let session = null;
	let playlist = null;
	if (!(await step("niconico access rights (watch + HLS session)", async () => {
		session = await niconicoOpenSession(tracks[0].id);
		return `${tracks[0].id}, domand_bid ${session.headers.cookie ? "set" : "MISSING"}`;
	}))) return;
	if (!(await step("niconico HLS playlist", async () => {
		playlist = await niconicoReadPlaylist(session);
		return `${playlist.segments.length} pieces, ${playlist.segments[0].key ? "AES-128" : "not encrypted"}`;
	}))) return;
	await step("niconico first piece (key + decrypt)", async () => {
		const load = createPartLoader(session.headers);
		const init = await load({ url: playlist.init, key: playlist.initKey, sequence: 0 }, true);
		const piece = await load(playlist.segments[0]);
		const type = (bytes) => String.fromCharCode(...bytes.subarray(4, 8));
		return `init ${init.byteLength} bytes (${type(init)}), first piece ${piece.byteLength} bytes (${type(piece)})`;
	});
}
