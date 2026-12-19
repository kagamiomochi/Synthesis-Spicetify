import assert from "node:assert/strict";
import { test } from "node:test";
import { makeSilentMp3 } from "../src/placeholders/mp3.js";

const FRAME_BYTES = 48;
const FRAME_MS = 24;

// Reads the ID3v2.3 tag back: { frames: { id -> body bytes }, tagEnd (offset of the first audio byte) }.
function readTag(bytes) {
	assert.equal(String.fromCharCode(...bytes.slice(0, 3)), "ID3");
	assert.deepEqual([...bytes.slice(3, 5)], [3, 0], "ID3v2.3");
	const size = (bytes[6] << 21) | (bytes[7] << 14) | (bytes[8] << 7) | bytes[9]; // synchsafe
	const tagEnd = 10 + size;
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const frames = {};
	for (let at = 10; at < tagEnd; ) {
		const id = String.fromCharCode(...bytes.slice(at, at + 4));
		const length = view.getUint32(at + 4);
		frames[id] = bytes.slice(at + 10, at + 10 + length);
		at += 10 + length;
	}
	return { frames, tagEnd };
}

// A text frame: encoding byte 1, a little-endian BOM, then UTF-16LE.
function decodeText(body) {
	assert.deepEqual([...body.slice(0, 3)], [1, 0xff, 0xfe]);
	return new TextDecoder("utf-16le").decode(body.slice(3));
}

async function build(options) {
	const blob = makeSilentMp3({ artist: "Artist", album: "Synthesis abc", title: "Title", seconds: 10, ...options });
	return { blob, bytes: new Uint8Array(await blob.arrayBuffer()) };
}

test("the file is an audio/mpeg blob with an ID3v2.3 tag", async () => {
	const { blob, bytes } = await build();
	assert.equal(blob.type, "audio/mpeg");
	readTag(bytes);
});

test("artist, album, title and length are written as tags", async () => {
	const { bytes } = await build({ artist: "Ado", album: "Synthesis nico.sm9", title: "Usseewa", seconds: 203 });
	const { frames } = readTag(bytes);
	assert.equal(decodeText(frames.TPE1), "Ado");
	assert.equal(decodeText(frames.TALB), "Synthesis nico.sm9");
	assert.equal(decodeText(frames.TIT2), "Usseewa");
	assert.equal(new TextDecoder("latin1").decode(frames.TLEN.slice(1)), "203000", "TLEN is in milliseconds");
});

test("non-ASCII text and characters outside the BMP survive", async () => {
	const { bytes } = await build({ title: "うっせぇわ 🎵", artist: "Ａｄｏ" });
	const { frames } = readTag(bytes);
	assert.equal(decodeText(frames.TIT2), "うっせぇわ 🎵");
	assert.equal(decodeText(frames.TPE1), "Ａｄｏ");
});

test("the default cover is a PNG, and a given cover replaces it", async () => {
	const png = readTag((await build()).bytes).frames.APIC;
	assert.equal(png[0], 0, "ISO-8859-1 text encoding");
	assert.equal(new TextDecoder("latin1").decode(png.slice(1, 10)), "image/png");
	assert.deepEqual([...png.slice(png.indexOf(0x89), png.indexOf(0x89) + 4)], [0x89, 0x50, 0x4e, 0x47]);

	const art = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
	const jpeg = readTag((await build({ art, artMime: "image/jpeg" })).bytes).frames.APIC;
	assert.equal(new TextDecoder("latin1").decode(jpeg.slice(1, 11)), "image/jpeg");
	assert.deepEqual([...jpeg.slice(-art.length)], [...art]);
});

test("the audio is a run of silent MPEG-2 Layer III frames that matches the length", async () => {
	for (const seconds of [1, 10, 203.5]) {
		const { bytes } = await build({ seconds });
		const { tagEnd } = readTag(bytes);
		const frames = Math.ceil((seconds * 1000) / FRAME_MS);
		assert.equal(bytes.length - tagEnd, frames * FRAME_BYTES, `${seconds}s`);
		for (let f = 0; f < frames; f++) {
			const at = tagEnd + f * FRAME_BYTES;
			assert.deepEqual([...bytes.slice(at, at + 4)], [0xff, 0xf3, 0x24, 0xc0], `frame ${f} of ${seconds}s`);
		}
	}
});

test("a long track is assembled from shared chunks and still has the exact size", async () => {
	const seconds = 700; // more than one 20000-frame chunk (480 s) plus a remainder
	const { bytes } = await build({ seconds });
	const { tagEnd } = readTag(bytes);
	const frames = Math.ceil((seconds * 1000) / FRAME_MS);
	assert.equal(bytes.length - tagEnd, frames * FRAME_BYTES);
	// The first frame of the second chunk and the very last frame are still valid frame headers.
	for (const f of [20000, frames - 1]) {
		const at = tagEnd + f * FRAME_BYTES;
		assert.deepEqual([...bytes.slice(at, at + 4)], [0xff, 0xf3, 0x24, 0xc0]);
	}
});
