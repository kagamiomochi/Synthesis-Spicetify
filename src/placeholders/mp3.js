// The silent MP3 (with ID3 tags and a provisional cover) that makes up a placeholder.

// The provisional cover a placeholder carries in its tags when the accent colour of the real cover is not known
// (a plain dark 64 x 64 PNG; see accent.js for the normal case). Spotify draws
// the embedded picture of a local file as the cover of its rows, so a slot that shows a placeholder holds a
// real <img> from the start, and the real cover is swapped in once it is known (see swapSlotImage).
const PLACEHOLDER_ART_PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAATElEQVR42u3PMQ0AAAwDoMqpf4WVsHsJOCB9LgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIClwHK5oBq36IsSQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));

// Builds a silent MP3 (MPEG-2 Layer III, 24 kHz, mono, 16 kbps) with ID3v2.3 tags. The first frame is an
// Info header that carries the frame count, so the length is exact; TLEN repeats it for tag readers.
export function makeSilentMp3({ artist, album, title, seconds, art = PLACEHOLDER_ART_PNG, artMime = "image/png" }) {
	const FRAME = 48; // 72 * 16000 / 24000 bytes, 576 samples = 24 ms per frame
	const CHUNK_FRAMES = 20000; // about 1 MB
	const frames = Math.ceil((seconds * 1000) / 24);
	const frame = (id, body) => {
		const out = new Uint8Array(10 + body.length);
		for (let i = 0; i < 4; i++) out[i] = id.charCodeAt(i);
		new DataView(out.buffer).setUint32(4, body.length); // ID3v2.3 frame sizes are plain big-endian
		out.set(body, 10);
		return out;
	};
	// UTF-16 with BOM (encoding byte 1), so that any title survives
	const text = (id, value) => {
		const body = new Uint8Array(3 + value.length * 2);
		body.set([1, 0xff, 0xfe]);
		for (let i = 0; i < value.length; i++) {
			const c = value.charCodeAt(i);
			body[3 + i * 2] = c & 0xff;
			body[4 + i * 2] = c >> 8;
		}
		return frame(id, body);
	};
	// TLEN is plain ISO-8859-1 digits, in milliseconds
	const numeric = (id, value) => {
		const s = String(value);
		const body = new Uint8Array(1 + s.length);
		for (let i = 0; i < s.length; i++) body[1 + i] = s.charCodeAt(i);
		return frame(id, body);
	};
	// APIC: the front cover. Text encoding 0 (ISO-8859-1), MIME type, picture type 3, empty description, the image.
	const picture = (mime, data) => {
		const head = [0, ...Array.from(mime, (c) => c.charCodeAt(0)), 0, 3, 0];
		const body = new Uint8Array(head.length + data.length);
		body.set(head);
		body.set(data, head.length);
		return frame("APIC", body);
	};
	const parts = [
		text("TIT2", title),
		text("TPE1", artist),
		text("TALB", album),
		numeric("TLEN", seconds * 1000),
		picture(artMime, art)
	];
	const tagSize = parts.reduce((n, p) => n + p.length, 0);
	const header = new Uint8Array([0x49, 0x44, 0x33, 3, 0, 0, (tagSize >> 21) & 0x7f, (tagSize >> 14) & 0x7f, (tagSize >> 7) & 0x7f, tagSize & 0x7f]);
	// The first frame carries the Xing/Info header, all the others are silent (a frame header and zeros).
	// Frame header: MPEG-2 Layer III, no CRC, bitrate index 2 (16 kbps), 24 kHz, mono.
	// The bitrate index must match FRAME, otherwise decoders reject the file as unplayable.
	const silent = (count) => {
		const bytes = new Uint8Array(FRAME * count);
		for (let f = 0; f < count; f++) bytes.set([0xff, 0xf3, 0x24, 0xc0], f * FRAME);
		return bytes;
	};
	const first = silent(1);
	first.set([0x49, 0x6e, 0x66, 0x6f], 13); // "Info"
	new DataView(first.buffer).setUint32(17, 1); // flags: frame count present
	new DataView(first.buffer).setUint32(21, frames);
	// A track of several hours is tens of megabytes, so the file is assembled as a Blob from one shared chunk
	// instead of one huge array (plus a copy of it).
	const blobParts = [header, ...parts, first];
	let left = frames;
	if (left >= CHUNK_FRAMES) {
		const chunk = silent(CHUNK_FRAMES);
		while (left >= CHUNK_FRAMES) {
			blobParts.push(chunk);
			left -= CHUNK_FRAMES;
		}
	}
	if (left > 0) blobParts.push(silent(left));
	return new Blob(blobParts, { type: "audio/mpeg" });
}