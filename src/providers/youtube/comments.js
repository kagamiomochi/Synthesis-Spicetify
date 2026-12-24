// YouTube Music: the comments of the video, through youtubei.js.

import { getInnertube } from "./client.js";

// `cursor` is the previous youtubei.js Comments page.
export async function youtubeFetchComments(track, cursor) {
	let page;
	try {
		page = cursor ? await cursor.getContinuation() : await (await getInnertube()).getComments(track.id);
	} catch (error) {
		// youtubei.js throws this when comments are turned off.
		if (/did not have any content/i.test(error?.message)) return { comments: [], next: null };
		throw error;
	}
	const comments = [...page.contents].map(({ comment }) => ({
		author: comment?.author?.name || "",
		text: comment?.content?.toString() || "",
		at: null,
		avatar: comment?.author?.thumbnails?.[0]?.url || "",
		meta: [comment?.published_time, comment?.like_count && comment.like_count !== "0" ? `\u{1F44D} ${comment.like_count}` : ""].filter(Boolean).join("  "),
	}));
	return { comments: comments.filter((comment) => comment.text), next: page.has_continuation ? page : null };
}
