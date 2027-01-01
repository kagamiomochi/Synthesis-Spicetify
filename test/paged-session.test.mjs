import assert from "node:assert/strict";
import test from "node:test";
import { pagedSession, uniqueConverter } from "../src/providers/shared.js";

const reader = (pages) => {
	let index = 0;
	return async () => {
		const page = pages[index];
		if (page instanceof Error) {
			pages.splice(index, 1); // fails once, then the same cursor works again
			throw page;
		}
		index++;
		return { items: page, done: index >= pages.length };
	};
};

test("hands out buffered items across pages", async () => {
	const session = pagedSession(reader([[1, 2, 3], [4]]));
	assert.deepEqual(await session.take(2), [1, 2]);
	assert.deepEqual(await session.take(5), [3, 4]);
	assert.equal(session.hasMore, false);
});

test("limits the reads of one take", async () => {
	const session = pagedSession(reader([[], [], [1]]), { attempts: 2 });
	assert.deepEqual(await session.take(1), []);
	assert.equal(session.hasMore, true);
	assert.deepEqual(await session.take(1), [1]);
});

test("rejects a failed read and can be retried", async () => {
	const session = pagedSession(reader([[1], new Error("offline"), [2]]));
	await assert.rejects(session.take(2), /offline/);
	assert.deepEqual(await session.take(2), [1, 2]);
});

test("returns a partial batch when asked to", async () => {
	const errors = [];
	const session = pagedSession(reader([[1], new Error("offline"), [2]]), { onPartial: (error) => errors.push(error.message) });
	assert.deepEqual(await session.take(2), [1]);
	assert.deepEqual(errors, ["offline"]);
	assert.deepEqual(await session.take(2), [2]);
});

test("drops IDs seen on earlier pages", () => {
	const unique = uniqueConverter((id) => (id ? { id } : null));
	assert.deepEqual(unique([1, 2, 0, 1]), [{ id: 1 }, { id: 2 }]);
	assert.deepEqual(unique([2, 3]), [{ id: 3 }]);
});
