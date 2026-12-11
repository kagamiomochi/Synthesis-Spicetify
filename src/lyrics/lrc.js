// Parser for LRC text (lyrics with a time tag in front of every line).

const TIME_TAG = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
const WORD_TAG = /<\d{1,3}:\d{2}(?:[.:]\d{1,3})?>/g; // enhanced LRC: a time tag in front of every word

// Returns [{ time (seconds), text }] sorted by time. A line without text (an instrumental gap) has an empty text.
export function parseLrc(text) {
	const lines = [];
	let offset = 0; // seconds; a positive offset makes the lyrics appear sooner
	for (const raw of String(text ?? "").split(/\r?\n/)) {
		const offsetTag = raw.match(/^\s*\[offset:\s*(-?\d+)\s*\]/i);
		if (offsetTag) {
			offset = Number(offsetTag[1]) / 1000;
			continue;
		}
		const tags = [...raw.matchAll(TIME_TAG)];
		if (!tags.length) continue; // metadata tags ([ar:...], [ti:...]) and blank lines
		const lyric = raw.replace(TIME_TAG, "").replace(WORD_TAG, "").trim();
		for (const tag of tags) {
			const fraction = tag[3] ? Number(tag[3]) / 10 ** tag[3].length : 0;
			lines.push({ time: Math.max(0, Number(tag[1]) * 60 + Number(tag[2]) + fraction - offset), text: lyric });
		}
	}
	return lines.sort((a, b) => a.time - b.time);
}

// Index of the line that is being sung at `seconds` (the last line that has started), or -1 before the first line.
export function lineIndexAt(lines, seconds) {
	let low = 0;
	let high = lines.length - 1;
	let found = -1;
	while (low <= high) {
		const mid = (low + high) >> 1;
		if (lines[mid].time <= seconds) {
			found = mid;
			low = mid + 1;
		} else {
			high = mid - 1;
		}
	}
	return found;
}
