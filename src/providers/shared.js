// What the services' search modules have in common.

// A paged session ({ take(n), hasMore }) over `read()`, which fetches the next page and resolves with
// { items, done }. `read` must advance its own cursor only after its request worked, so that a failed take()
// can simply be retried.
//   attempts     reads one take() may cost (a page can hold nothing new or nothing playable)
//   onPartial    if set, a failed read hands out what is already buffered (after reporting the error here)
export function pagedSession(read, { attempts = Infinity, onPartial } = {}) {
	const buffer = [];
	let done = false;
	return {
		// True while there is anything left to hand out or to fetch.
		get hasMore() {
			return buffer.length > 0 || !done;
		},
		// Returns up to `count` items. Fetches further pages when the buffer runs dry.
		async take(count) {
			for (let attempt = 0; attempt < attempts && buffer.length < count && !done; attempt++) {
				try {
					const page = await read();
					buffer.push(...page.items);
					done = page.done;
				} catch (error) {
					// With nothing left, reject (the next take() tries again).
					if (!onPartial || !buffer.length) throw error;
					onPartial(error);
					break;
				}
			}
			return buffer.splice(0, count);
		},
	};
}

// A converter for the pages of one search: maps every raw item with `convert` (an item or null) and drops
// IDs that an earlier page already had.
export function uniqueConverter(convert) {
	const seen = new Set();
	return (rawItems) => {
		const items = [];
		for (const raw of rawItems) {
			const item = convert(raw);
			if (!item || seen.has(item.id)) continue;
			seen.add(item.id);
			items.push(item);
		}
		return items;
	};
}

// A session with nothing in it.
export const NO_RESULTS = { hasMore: false, take: async () => [] };

// A track as fetchDisplay() reports it, for covers that need no letterboxing.
export const toDisplay = (track) => ({ title: track.title, artist: track.artists.join(", "), album: track.album, thumbnail: track.thumbnail, letterbox: false });
