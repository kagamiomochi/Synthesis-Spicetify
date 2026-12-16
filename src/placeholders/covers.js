// The cover URLs to try for the picture embedded in a placeholder, largest first.
// The URL a track carries is sized for lists (226 px for YouTube Music), which is too small for a cover.

import { providers } from "../providers/index.js";
import { COVER_SIZE } from "./accent.js";

// A video thumbnail of i.ytimg.com. The signed query part (?sqp=...) is valid for that one file only, so it is dropped.
const YOUTUBE_VIDEO_THUMB_RE = /^(https:\/\/i\d*\.ytimg\.com\/vi\/[\w-]{11}\/)(?:default|mqdefault|hqdefault|sddefault|hq720|maxresdefault)\.jpg(?:\?.*)?$/;

// -> [{ url, letterbox }]; the URL the track already has is always the last resort.
export function coverCandidates(track, info) {
	const url = info.thumbnail;
	if (!url) return [];
	const list = [];
	const add = (candidate, letterbox) => {
		if (candidate && !list.some((c) => c.url === candidate)) list.push({ url: candidate, letterbox });
	};
	const video = YOUTUBE_VIDEO_THUMB_RE.exec(url);
	if (video) {
		add(`${video[1]}maxresdefault.jpg`, false); // 1280 x 720, no bars, but not made for every video
		add(`${video[1]}sddefault.jpg`, true); // 640 x 480 with black bars above and below
	} else {
		add(providers[track.provider]?.resizeThumbnail?.(url, COVER_SIZE), info.letterbox);
	}
	add(url, info.letterbox);
	return list;
}
