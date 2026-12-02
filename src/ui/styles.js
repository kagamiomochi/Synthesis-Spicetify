// The extension's stylesheet (styles.css, bundled as text).

import { h } from "../dom.js";
import css from "./styles.css";

export function initStyles() {
	document.head.append(h("style", { id: "synthesis-spicetify-style" }, css));
}
