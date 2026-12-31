// The "Lyrics from LRCLIB" credit: a link to the page of the record the lyrics came from.

import { h } from "../dom.js";
import { t } from "../i18n/index.js";
import { openExternal } from "../util.js";

const TRACK_PAGE = "https://lrclib.net/tracks/";

export function sourceLink({ sourceId }) {
	if (!sourceId) return null;
	return h("button", { class: "ss-link ss-lyrics-source", title: t("lyricsSourceOpen"), onClick: () => openExternal(`${TRACK_PAGE}${sourceId}`) }, `${t("lyricsSource")} (#${sourceId}) \u2197`);
}
