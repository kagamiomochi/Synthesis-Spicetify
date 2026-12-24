// The video of the Now Playing panel, laid over the cover art like Spotify's own videos. The video is muted and only
// follows the audio that is already playing, so it never takes part in playback itself. It is shown for the services
// that have openVideo (see source.js). Status messages go to a small card among the panel's sections.

import { config } from "../config.js";
import { h } from "../dom.js";
import { t } from "../i18n/index.js";
import { logWarn } from "../log.js";
import { findCover, findHost } from "../lyrics/card.js";
import { trackKey } from "../playback/audio-cache.js";
import { runtime, state } from "../playback/state.js";
import { openInBrowser, providers } from "../providers/index.js";
import { closeTranscoder } from "./transcode.js";

const SYNC_MS = 250;
const MAX_DRIFT_SECONDS = 0.3; // a larger difference from the audio is corrected by seeking
const MAX_DURATION_MS = 15 * 60 * 1000; // the whole video is buffered in memory, so very long ones are skipped

const card = {
	el: null,
	video: null,
	status: null,
	link: null,
	key: null, // track key the card holds
	abort: null, // AbortController of the current load
	url: null, // object URL of the MediaSource
	hidden: false, // this track has no video
};

function ensureCard() {
	if (card.el) return;
	card.video = h("video", { class: "ss-video-el" });
	card.video.muted = true;
	card.video.playsInline = true;
	card.video.disableRemotePlayback = true;
	card.video.addEventListener("click", (event) => {
		// The cover under the video has its own click action.
		event.preventDefault();
		event.stopPropagation();
		const toggled = document.fullscreenElement ? document.exitFullscreen() : card.video.requestFullscreen();
		toggled.catch((error) => logWarn("fullscreen failed", error));
	});
	card.video.addEventListener("loadeddata", () => card.video.classList.add("ss-video-ready"));
	card.status = h("div", { class: "ss-video-status" });
	card.link = h("button", { class: "ss-link", onClick: () => state.current && openInBrowser(state.current) }, t("videoOpen"));
	card.el = h("div", { class: "ss-video" }, card.status, card.link);
}

function showStatus(text) {
	card.status.textContent = text;
	card.el.hidden = !text;
}

// Stops the download and frees the buffered video.
function release() {
	if (card.key === null && !card.el?.isConnected) return;
	card.abort?.abort();
	card.abort = null;
	card.key = null;
	card.hidden = false;
	if (card.video) {
		card.video.classList.remove("ss-video-ready");
		card.video.removeAttribute("src");
		card.video.load();
		card.video.remove();
	}
	if (card.url) URL.revokeObjectURL(card.url);
	card.url = null;
	card.el?.remove();
}

// Feeds downloaded chunks into a SourceBuffer one at a time.
function createSink(mediaSource, mime) {
	const buffer = mediaSource.addSourceBuffer(mime);
	const queue = [];
	let ended = false;
	const pump = () => {
		if (buffer.updating || mediaSource.readyState !== "open") return;
		if (queue.length) {
			try {
				buffer.appendBuffer(queue.shift());
			} catch (error) {
				logWarn("video append failed", error);
				queue.length = 0;
			}
		} else if (ended) {
			mediaSource.endOfStream();
		}
	};
	buffer.addEventListener("updateend", pump);
	return {
		push(chunk) {
			queue.push(chunk);
			pump();
		},
		end() {
			ended = true;
			pump();
		},
	};
}

async function load(track) {
	const abort = new AbortController();
	const { signal } = abort;
	card.abort = abort;
	showStatus(t("videoLoading"));
	try {
		const source = await providers[track.provider].openVideo(track, signal);
		if (signal.aborted) return;
		if (!source) {
			card.hidden = true;
			card.el.remove();
			card.video.remove();
			return;
		}
		if (!source.mime) return showStatus(t("videoUnsupported"));

		const mediaSource = new MediaSource();
		card.url = URL.createObjectURL(mediaSource);
		card.video.src = card.url;
		await new Promise((resolve) => mediaSource.addEventListener("sourceopen", resolve, { once: true }));
		if (signal.aborted) return;
		const sink = createSink(mediaSource, source.mime);
		showStatus("");
		await source.download((chunk) => !signal.aborted && sink.push(chunk), () => runtime.player.currentTime);
		if (!signal.aborted) sink.end();
	} catch (error) {
		if (signal.aborted) return;
		logWarn("video load failed", error);
		showStatus(t("videoFailed", error?.message || error));
	}
}

// Keeps the muted video at the position and play state of the audio.
function follow() {
	const { video } = card;
	if (!video?.src || !video.isConnected || video.readyState === 0) return;
	const target = runtime.player.currentTime;
	if (!video.seeking && Math.abs(video.currentTime - target) > MAX_DRIFT_SECONDS) video.currentTime = target;
	const playing = state.status === "playing" && !runtime.player.paused;
	if (playing && video.paused && !video.ended) video.play().catch(() => {});
	else if (!playing && !video.paused) video.pause();
}

// Loads the video again after a setting that changes how it is loaded.
export function restartVideo() {
	release();
	if (!config.videoEnabled || !config.videoTranscode) closeTranscoder();
	syncVideo();
}

// Brings the card to what the playback state asks for. Safe to call at any time.
export function syncVideo() {
	const track = config.videoEnabled && state.status !== "idle" ? state.current : null;
	if (!track || !providers[track.provider]?.openVideo || track.durationMs > MAX_DURATION_MS) return release();
	const key = trackKey(track);
	if (card.key !== null && card.key !== key) release();
	if (card.hidden) return;
	const host = findHost(); // null while the panel is closed: nothing is downloaded then
	const cover = findCover();
	if (!host || !cover) return;
	ensureCard();
	if (card.el.parentElement !== host.parent) host.top ? host.parent.prepend(card.el) : host.parent.append(card.el);
	if (card.video.parentElement !== cover) cover.append(card.video);
	if (card.key === null) {
		card.key = key;
		load(track);
	}
}

// The panel is re-rendered by Spotify at any time, so the card is checked on the same timer that follows the audio.
export function initVideo() {
	setInterval(() => {
		syncVideo();
		follow();
	}, SYNC_MS);
}
