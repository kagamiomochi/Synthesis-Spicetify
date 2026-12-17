// Puts a second audio element exactly on the playhead of the main one, for the hand-over in crossfade.js.
// The second element is started muted next to the main audio, and its offset is measured while both are playing.
// Only when they agree is it made audible (and the main audio stopped), so the switch itself leaves neither a gap
// nor a repeat. Everything an element needs is passed in, so that this file can be tested in Node.

import { debug } from "../log.js";

const TOLERANCE_S = 0.015; // the offset at which the two are treated as one
const MAX_TRIES = 3;
const BUDGET_MS = 3000; // the longest the alignment may take
const SETTLE_MS = 120; // how long both play before the offset is measured
const FIRST_LEAD_S = 0.35; // how far ahead of the main audio the second element is first seeked
const LEAD_STEP_S = 0.3; // added to the lead when the seek took longer than the lead
const END_MARGIN_S = 0.8; // what must be left of the track after the alignment
const SEEK_TIMEOUT_MS = 1500;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Resolves true when the event fires, false when the time runs out.
export function once(el, name, ms) {
	return new Promise((resolve) => {
		const finish = (ok) => {
			clearTimeout(timer);
			el.removeEventListener(name, onEvent);
			resolve(ok);
		};
		const onEvent = () => finish(true);
		const timer = setTimeout(() => finish(false), ms);
		el.addEventListener(name, onEvent, { once: true });
	});
}

// `latency.s` is how long the second element needs from play() to its first sample. It is measured on every try and
// kept in the object, so that the next hand-over starts with a good estimate.
// Resolves the offset in seconds (second element minus main audio; both are playing) when aligned, or null when not
// (too little time, a seek that never finished, play() refused, or isStale() turned true). The main audio is never
// touched here.
export async function alignSecondElement(main, el, { isStale, latency }) {
	const budgetMs = Math.min(BUDGET_MS, (el.duration - main.currentTime - END_MARGIN_S) * 1000);
	const deadline = performance.now() + budgetMs;
	let lead = FIRST_LEAD_S;
	for (let attempt = 1; attempt <= MAX_TRIES && performance.now() < deadline; attempt++) {
		const target = main.currentTime + lead;
		if (!(target < el.duration - END_MARGIN_S)) return null;
		el.currentTime = target;
		if (!(await once(el, "seeked", SEEK_TIMEOUT_MS)) || isStale()) return null;
		const startAt = target - latency.s;
		if (main.currentTime > startAt) {
			// The seek took longer than the lead: the main audio is already past the point to start from.
			debug("crossfade", `align #${attempt}: seek too slow for a ${lead.toFixed(2)}s lead`);
			lead += LEAD_STEP_S;
			continue;
		}
		while (main.currentTime < startAt && performance.now() < deadline) await sleep(4);
		if (isStale() || main.paused || main.ended) return null;
		try {
			await el.play();
		} catch {
			return null;
		}
		await sleep(SETTLE_MS);
		if (isStale() || el.paused || main.paused || main.ended) return null;
		const offset = el.currentTime - main.currentTime; // > 0: the second element is ahead
		const before = latency.s;
		// It started offset seconds early compared with the main audio, so its latency is that much shorter.
		latency.s = Math.min(0.5, Math.max(0, before - offset));
		debug("crossfade", `align #${attempt}: offset ${(offset * 1000).toFixed(0)} ms, start latency ${(before * 1000).toFixed(0)} -> ${(latency.s * 1000).toFixed(0)} ms`);
		if (Math.abs(offset) <= TOLERANCE_S) return offset;
		el.pause();
	}
	return null;
}
