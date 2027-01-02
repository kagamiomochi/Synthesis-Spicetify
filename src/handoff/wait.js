// Waiting for Spotify to do something, driven by its events instead of a fixed delay.
//
// Every wait here still has a timeout, but only as the bound for "it did not happen". The wait ends as soon as
// the event arrives. This file uses nothing but the Spicetify global, so it can be tested on its own.

// Runs check() on every songchange (and once right away when `immediate`), and resolves with true as soon as it
// returns something truthy, or with false after timeoutMs.
function watchSongChange(check, timeoutMs, immediate) {
	return new Promise((resolve) => {
		const finish = (holds) => {
			clearTimeout(timer);
			Spicetify.Player.removeEventListener("songchange", onChange);
			resolve(holds);
		};
		const onChange = () => {
			if (check()) finish(true);
		};
		// With `immediate` the check is about a state, so look once more: the event may never have arrived.
		const timer = setTimeout(() => finish(immediate && Boolean(check())), timeoutMs);
		Spicetify.Player.addEventListener("songchange", onChange);
		if (immediate && check()) finish(true);
	});
}

// Resolves with true on the next songchange, or with false after timeoutMs when Spotify stayed where it was.
// (A move that did not happen sends no event, so the timeout is the only way to tell that case.)
export const waitForSongChange = (timeoutMs) => watchSongChange(() => true, timeoutMs, false);

// Resolves with true once predicate() holds, checked right away and on every songchange; false after timeoutMs.
export const waitForPlayer = (predicate, timeoutMs) => watchSongChange(predicate, timeoutMs, true);

// Resolves with true once predicate() holds, checked right away and on every update of Spotify's queue; false
// when it still does not hold after timeoutMs.
export function waitForQueue(predicate, timeoutMs) {
	return new Promise((resolve) => {
		// Spicetify's own extensions listen to queue_update on the player API as well.
		const events = Spicetify.Player.origin?._events ?? Spicetify.Platform?.PlayerAPI?._events;
		const finish = (holds) => {
			clearTimeout(timer);
			events?.removeListener?.("queue_update", check);
			resolve(holds);
		};
		function holds() {
			try {
				return Boolean(predicate());
			} catch {
				return false; // the queue could not be read this time
			}
		}
		function check() {
			if (holds()) finish(true);
		}
		// Checked once more at the end: queue_update comes from a private API and may stop firing.
		const timer = setTimeout(() => finish(holds()), timeoutMs);
		events?.addListener?.("queue_update", check);
		check();
	});
}
