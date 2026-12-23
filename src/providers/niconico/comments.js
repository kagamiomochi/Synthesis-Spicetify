// Niconico: the comments of a video (nvComment), the way the web player and yt-dlp get them.

import { NICONICO_ORIGIN, niconicoJson } from "./api.js";

// One request returns everything the player would show, so there is no paging. `follow`: sorted by playback time.
export async function niconicoFetchComments(track) {
	const { data: watch } = await niconicoJson(`${NICONICO_ORIGIN}/api/watch/v3_guest/${encodeURIComponent(track.id)}`, {
		query: { actionTrackId: `AAAAAAAAAA_${Date.now()}` },
		headers: { accept: "*/*" },
	});
	const nv = watch?.comment?.nvComment;
	if (!nv?.server || !nv.threadKey) return { comments: [], next: null };
	const { data } = await niconicoJson(`${nv.server}/v1/threads`, {
		method: "POST",
		body: { params: nv.params, threadKey: nv.threadKey, additionals: {} },
		headers: { "content-type": "text/plain;charset=UTF-8", origin: NICONICO_ORIGIN, "x-client-os-type": "others" },
	});
	// The "owner" fork is the uploader's own overlay (often scripts), not what viewers wrote.
	const comments = (data?.threads ?? [])
		.filter((thread) => thread.fork !== "owner")
		.flatMap((thread) => thread.comments ?? [])
		.filter((item) => item?.body)
		.map((item) => ({ author: "", text: item.body, at: (Number(item.vposMs) || 0) / 1000, meta: "" }))
		.sort((a, b) => a.at - b.at);
	return { comments, next: null, follow: true };
}
