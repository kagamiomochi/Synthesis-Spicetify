import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { importFresh, installLocalStorage } from "./helpers/browser.mjs";

const STORE_KEY = "synthesis-spicetify:on-spotify";
const DAY = 24 * 60 * 60 * 1000;
const SAVE_WAIT = 2500; // a little more than the delay before the answers are written

const track = (title, artist) => ({ provider: "youtube", id: title, title, artists: [artist], durationMs: 0 });
const trackEntry = (name, artist) => ({
	item: { __typename: "TrackResponseWrapper", data: { __typename: "Track", name, artists: { items: [{ profile: { name: artist } }] } } },
});

// Counts how often Spotify is asked and answers with the given tracks ([] for a song that Spotify lacks), or with an error.
function spotifyAnswers(reply) {
	const calls = { count: 0 };
	globalThis.Spicetify.GraphQL = {
		Definitions: { searchModalResults: {} },
		Request: async () => {
			calls.count++;
			return reply;
		},
	};
	return calls;
}
const found = (name, artist) => ({ data: { searchV2: { topResultsV2: { itemsV2: [trackEntry(name, artist)] } } } });
const missing = { data: { searchV2: { topResultsV2: { itemsV2: [] } } } };

async function setup(initialStore) {
	mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_800_000_000_000 });
	const store = installLocalStorage(initialStore);
	globalThis.Spicetify ??= {};
	const catalog = await importFresh("../../src/home/catalog.js");
	return { store, catalog };
}

test("an answer is written to localStorage after a pause, and a fresh start uses it without asking Spotify", async (t) => {
	t.after(() => mock.timers.reset());
	const { store, catalog } = await setup();
	let calls = spotifyAnswers(found("Halo", "Prezioso"));
	assert.equal(await catalog.isOnSpotify(track("Halo", "Prezioso")), true);
	assert.equal(store.has(STORE_KEY), false, "not written at once");
	mock.timers.tick(SAVE_WAIT);
	assert.ok(store.has(STORE_KEY));

	const again = await importFresh("../../src/home/catalog.js"); // a new start: the memory is empty, localStorage is kept
	calls = spotifyAnswers(missing);
	assert.equal(await again.isOnSpotify(track("Halo", "Prezioso")), true);
	assert.equal(calls.count, 0);
});

test("a song that Spotify lacks is remembered too", async (t) => {
	t.after(() => mock.timers.reset());
	const { catalog } = await setup();
	spotifyAnswers(missing);
	assert.equal(await catalog.isOnSpotify(track("Only Elsewhere", "Nobody")), false);
	mock.timers.tick(SAVE_WAIT);

	const again = await importFresh("../../src/home/catalog.js");
	const calls = spotifyAnswers(found("Only Elsewhere", "Nobody"));
	assert.equal(await again.isOnSpotify(track("Only Elsewhere", "Nobody")), false);
	assert.equal(calls.count, 0);
});

test("\"not on Spotify\" is asked again after 3 days, \"on Spotify\" only after 30", async (t) => {
	t.after(() => mock.timers.reset());
	const { catalog } = await setup();
	spotifyAnswers(found("Has It", "Alpha"));
	await catalog.isOnSpotify(track("Has It", "Alpha"));
	spotifyAnswers(missing);
	await catalog.isOnSpotify(track("Lacks It", "Bravo"));
	mock.timers.tick(SAVE_WAIT);

	mock.timers.tick(3 * DAY + 1000);
	let again = await importFresh("../../src/home/catalog.js");
	let calls = spotifyAnswers(found("Lacks It", "Bravo")); // by now Spotify has it
	assert.equal(await again.isOnSpotify(track("Has It", "Alpha")), true);
	assert.equal(calls.count, 0, "\"on Spotify\" is still remembered");
	assert.equal(await again.isOnSpotify(track("Lacks It", "Bravo")), true);
	assert.equal(calls.count, 1, "\"not on Spotify\" was asked again");

	mock.timers.tick(31 * DAY);
	again = await importFresh("../../src/home/catalog.js");
	calls = spotifyAnswers(found("Has It", "Alpha"));
	await again.isOnSpotify(track("Has It", "Alpha"));
	assert.equal(calls.count, 1, "\"on Spotify\" was asked again after 30 days");
});

test("a failed look-up is not written", async (t) => {
	t.after(() => mock.timers.reset());
	const { store, catalog } = await setup();
	spotifyAnswers({ errors: [{ message: "rate limited" }] });
	await assert.rejects(catalog.isOnSpotify(track("Failing", "Nobody")));
	mock.timers.tick(SAVE_WAIT);
	const stored = store.get(STORE_KEY);
	assert.ok(!stored || !JSON.parse(stored).items["youtube:Failing"]);
});

test("stored data of another version, or broken data, is ignored", async (t) => {
	t.after(() => mock.timers.reset());
	for (const stored of [JSON.stringify({ v: 999, items: { "youtube:Halo": [1, 1_800_000_000_000] } }), "{not json", JSON.stringify({ v: 1, items: { "youtube:Halo": "x" } })]) {
		const { catalog } = await setup({ [STORE_KEY]: stored });
		const calls = spotifyAnswers(found("Halo", "Prezioso"));
		assert.equal(await catalog.isOnSpotify(track("Halo", "Prezioso")), true);
		assert.equal(calls.count, 1);
		mock.timers.reset();
	}
});

test("only the newest answers are kept when there are too many", async (t) => {
	t.after(() => mock.timers.reset());
	const { store, catalog } = await setup();
	spotifyAnswers(missing);
	for (let i = 0; i < 3100; i++) {
		await catalog.isOnSpotify(track(`Song ${i}`, "X"));
		mock.timers.tick(1);
	}
	mock.timers.tick(SAVE_WAIT);
	const items = JSON.parse(store.get(STORE_KEY)).items;
	assert.equal(Object.keys(items).length, 3000);
	assert.ok(items["youtube:Song 3099"], "the newest is kept");
	assert.equal(items["youtube:Song 0"], undefined, "the oldest is dropped");
});
