// Tiny DOM helpers (h, svg, setText).

export const svg = (path) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>`;

export function h(tag, props = {}, ...children) {
	const el = document.createElement(tag);
	for (const [key, value] of Object.entries(props || {})) {
		if (value == null || value === false) continue;
		if (key === "class") el.className = value;
		else if (key === "html") el.innerHTML = value;
		else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2).toLowerCase(), value);
		else el.setAttribute(key, value === true ? "" : value);
	}
	for (const child of children.flat()) {
		if (child == null || child === false) continue;
		el.append(child.nodeType ? child : document.createTextNode(String(child)));
	}
	return el;
}

export const setText = (el, text) => {
	if (el.textContent !== text) el.textContent = text;
};