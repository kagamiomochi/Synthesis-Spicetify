// Internet Archive: steps of the connection test.

import { archiveSearch } from "./search.js";

export async function archiveDiagnose(log, step) {
	await step("Internet Archive search + metadata", async () => {
		const tracks = await archiveSearch("jazz", 3);
		if (!tracks.length) throw new Error("0 results");
		return `${tracks.length} results, first: ${tracks[0].id}`;
	});
}
