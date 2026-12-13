import assert from "node:assert/strict";
import { test } from "node:test";
import { TimeoutError, createWatchdog, guardResponse } from "../src/net/guard.js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Behaves like a libcurl.js response: the body stream is errored with a plain string when the request is aborted.
function fakeResponse(signal, { headers = {}, status = 200 } = {}) {
	let controller;
	const body = new ReadableStream({
		start(c) {
			controller = c;
			signal.addEventListener("abort", () => c.error("The operation was aborted."), { once: true });
		},
	});
	const res = new Response(body, { status, headers });
	return { res, push: (text) => controller.enqueue(new TextEncoder().encode(text)), end: () => controller.close() };
}

test("a deadline aborts the signal and is reported as TimeoutError", async () => {
	const dog = createWatchdog(undefined, "Request to example.com");
	dog.arm(30);
	await sleep(80);
	assert.equal(dog.signal.aborted, true);
	const error = dog.fail(new Error("libcurl: aborted"));
	assert.ok(error instanceof TimeoutError);
	assert.equal(error.name, "TimeoutError");
	assert.match(error.message, /example\.com/);
});

test("disarm() cancels the deadline", async () => {
	const dog = createWatchdog(undefined);
	dog.arm(30);
	dog.disarm();
	await sleep(80);
	assert.equal(dog.signal.aborted, false);
});

test("an abort by the caller is not turned into a timeout", async () => {
	const parent = new AbortController();
	const dog = createWatchdog(parent.signal);
	dog.arm(1000);
	parent.abort();
	assert.equal(dog.signal.aborted, true);
	const original = new Error("aborted");
	assert.equal(dog.fail(original), original);
	assert.equal(dog.expired, null);
});

test("a parent that is aborted already aborts the signal at once", () => {
	const parent = new AbortController();
	parent.abort();
	assert.equal(createWatchdog(parent.signal).signal.aborted, true);
});

test("a body that goes silent rejects with TimeoutError and stops the request", async () => {
	const dog = createWatchdog(undefined);
	const { res, push } = fakeResponse(dog.signal);
	const guarded = guardResponse(res, dog, 50);
	push("abc");
	const reader = guarded.body.getReader();
	const first = await reader.read();
	assert.equal(new TextDecoder().decode(first.value), "abc");
	await assert.rejects(reader.read(), (error) => error instanceof TimeoutError);
	assert.equal(dog.signal.aborted, true);
});

test("steady progress keeps a long body alive", async () => {
	const dog = createWatchdog(undefined);
	const { res, push, end } = fakeResponse(dog.signal);
	const guarded = guardResponse(res, dog, 80);
	const done = guarded.text();
	for (let i = 0; i < 6; i++) {
		await sleep(40); // the whole body takes longer than the stall limit, but no single wait does
		push(String(i));
	}
	end();
	assert.equal(await done, "012345");
});

test("a slow consumer is not a stall", async () => {
	const dog = createWatchdog(undefined);
	const { res, push, end } = fakeResponse(dog.signal);
	const guarded = guardResponse(res, dog, 50);
	push("a");
	push("b");
	end();
	const reader = guarded.body.getReader();
	const chunks = [];
	for (;;) {
		await sleep(120); // busy for longer than the stall limit between two reads
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(new TextDecoder().decode(value));
	}
	assert.deepEqual(chunks, ["a", "b"]);
	assert.equal(dog.signal.aborted, false);
});

test("buffered readers (text, json, arrayBuffer, blob) are guarded too", async () => {
	for (const method of ["text", "json", "arrayBuffer", "blob"]) {
		const dog = createWatchdog(undefined);
		const { res } = fakeResponse(dog.signal);
		const guarded = guardResponse(res, dog, 40);
		await assert.rejects(guarded[method](), (error) => error instanceof TimeoutError, method);
	}
});

test("json() and blob() still work and keep the content type", async () => {
	const dog = createWatchdog(undefined);
	const first = fakeResponse(dog.signal, { headers: { "content-type": "application/json" } });
	const json = guardResponse(first.res, dog, 200).json();
	first.push('{"ok":');
	first.push("true}");
	first.end();
	assert.deepEqual(await json, { ok: true });

	const dog2 = createWatchdog(undefined);
	const second = fakeResponse(dog2.signal, { headers: { "content-type": "image/png" } });
	const blob = guardResponse(second.res, dog2, 200).blob();
	second.push("x");
	second.end();
	assert.equal((await blob).type, "image/png");
});

test("an abort by the caller during a read keeps the original error", async () => {
	const parent = new AbortController();
	const dog = createWatchdog(parent.signal);
	const { res } = fakeResponse(dog.signal);
	const guarded = guardResponse(res, dog, 1000);
	const pending = guarded.text();
	parent.abort();
	await assert.rejects(pending, (error) => !(error instanceof TimeoutError));
});

test("a response without a body is returned as it is", () => {
	const dog = createWatchdog(undefined);
	const res = new Response(null, { status: 204 });
	assert.equal(guardResponse(res, dog, 50), res);
});

test("cancelling the body releases the watchdog", async () => {
	const parent = new AbortController();
	const dog = createWatchdog(parent.signal);
	const { res } = fakeResponse(dog.signal);
	const guarded = guardResponse(res, dog, 1000);
	await guarded.body.cancel();
	parent.abort(); // the listener of the watchdog is gone: this must not throw or change anything it owns
	assert.equal(dog.expired, null);
});
