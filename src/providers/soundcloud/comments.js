// SoundCloud: the comments of a track (api-v2), each tied to a position in the track.

import { SOUNDCLOUD_API, soundcloudCall } from "./api.js";

// `cursor` is the next_href of the previous page.
export async function soundcloudFetchComments(track, cursor) {
	const data = cursor
		? await soundcloudCall(cursor)
		: await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${encodeURIComponent(track.id)}/comments`, { threaded: 0, filter_replies: 1, limit: 50 });
	const comments = (data?.collection ?? [])
		.filter((item) => item?.body)
		.map((item) => ({
			author: item.user?.username || "",
			text: item.body,
			at: Number.isFinite(item.timestamp) ? item.timestamp / 1000 : null,
			meta: "",
			avatar: item.user?.avatar_url || "",
		}));
	return { comments, next: data?.next_href || null };
}
