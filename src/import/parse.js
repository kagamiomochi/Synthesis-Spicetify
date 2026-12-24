// Reads the list of missed tracks: a Tune My Music CSV, or plain "Artist - Title" lines.

// Splits CSV text into rows of cells (quoted cells may hold commas, quotes and line breaks).
function csvRows(text) {
	const rows = [];
	let row = [];
	let cell = "";
	let quoted = false;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (quoted) {
			if (c !== '"') cell += c;
			else if (text[i + 1] === '"') cell += text[++i];
			else quoted = false;
		} else if (c === '"' && !cell) quoted = true;
		else if (c === ",") {
			row.push(cell);
			cell = "";
		} else if (c === "\n") {
			rows.push([...row, cell]);
			row = [];
			cell = "";
		} else if (c !== "\r") cell += c;
	}
	rows.push([...row, cell]);
	return rows;
}

// "Artist - Title" split at the first dash; a line without one is a title alone.
function fromLine(line) {
	const match = /^(.+?)\s+[-–—]\s+(.+)$/.exec(line);
	return match ? { artist: match[1].trim(), title: match[2].trim() } : { artist: "", title: line };
}

export function parseTrackList(input) {
	const text = String(input ?? "").replace(/^\uFEFF/, "");
	const [head = [], ...body] = csvRows(text);
	const names = head.map((name) => name.trim().toLowerCase());
	const column = (...aliases) => names.findIndex((name) => aliases.includes(name));
	const title = column("track name", "title", "track");
	if (title < 0) {
		return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
			.map((line) => ({ ...fromLine(line), playlist: "" }));
	}
	const artist = column("artist name", "artist", "artists");
	const playlist = column("playlist name", "playlist");
	return body.flatMap((row) => {
		const name = row[title]?.trim();
		if (!name) return [];
		const by = row[artist]?.trim() ?? "";
		// A transfer from free text keeps "Artist - Title" in the title column.
		return [{ ...(by ? { artist: by, title: name } : fromLine(name)), playlist: row[playlist]?.trim() ?? "" }];
	});
}
