// Drawing word-synced lines, shared by the lyrics view and the lyrics card.

import { h } from "../dom.js";

export const WORD_LEAD_SECONDS = 0.05; // words follow the singing more closely than lines do

// One element per word, or an empty list for a line without word timing.
export const wordElements = (line) => (line.words ?? []).map((word) => h("span", { class: "ss-word" }, word.text));

// Lights up the words that have started (and dims them again after a seek back).
export function paintWords(els, line, seconds) {
	if (!els?.length) return;
	els.forEach((el, i) => el.classList.toggle("ss-word-on", seconds >= line.words[i].time));
}
