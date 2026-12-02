// Small widgets of the settings dialog.

import { h } from "../../dom.js";
import { t } from "../../i18n/index.js";
import { copyText } from "../../util.js";

// A command of the setup guide. Clicking it copies the text.
export function commandBlock(label, text) {
	return h(
		"div",
		{},
		label && h("div", { class: "ss-desc" }, label),
		h("pre", { class: "ss-cmd", title: t("copyHint"), onClick: () => copyText(text) }, text)
	);
}

// A button that needs two clicks within a few seconds: the first one arms it, the second one confirms.
export function createConfirmButton(label, armedLabel, onConfirm) {
	let armed = false;
	let timer = null;
	const button = h(
		"button",
		{
			class: "ss-secondary",
			onClick: () => {
				if (!armed) {
					armed = true;
					button.textContent = armedLabel;
					timer = setTimeout(disarm, 4000);
					return;
				}
				disarm();
				onConfirm();
			},
		},
		label
	);
	function disarm() {
		armed = false;
		clearTimeout(timer);
		button.textContent = label;
	}
	return button;
}