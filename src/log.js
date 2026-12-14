// The log of the extension: what it prints to the console is also kept in a small ring buffer, so that the settings
// can copy it for a bug report (see report.js). Nothing here depends on Spicetify or on other modules, so it is
// safe to import from anywhere (including boot.js and config.js) and can be tested in Node.
//
// Console output stays as it was: open the devtools of Spotify and filter by "Synthesis Spicetify".

const PREFIX = "[Synthesis Spicetify]";
const MAX_ENTRIES = 300;
const MAX_TEXT = 600;
const STACK_FRAMES = 3;

const entries = [];

// The log is copied into bug reports, so what must not be shared is removed before an entry is stored:
// the query of a URL (signed URLs carry keys), tokens and cookies, and anything shaped like a UUID (the ListenBrainz
// token is one).
export function sanitize(text) {
	return String(text)
		.replace(/((?:https?|wss?):\/\/[^\s"'<>?#]*)[?#][^\s"'<>]*/gi, "$1?…")
		.replace(/\b(token|secret|password|authorization|cookie|sapisid|apisid|visitor_?data|po_?token)\b(\s*[=:]\s*)(?:bearer\s+)?(?:"[^"]*"|'[^']*'|\S+)/gi, "$1$2[hidden]")
		.replace(/\b(bearer\s+)[\w.~+/=-]+/gi, "$1[hidden]")
		.replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "[uuid]");
}

function describe(arg, withStack) {
	if (typeof arg === "string") return arg;
	if (arg instanceof Error || (arg && typeof arg === "object" && typeof arg.message === "string")) {
		const head = `${arg.name || "Error"}: ${arg.message}`;
		if (!withStack || typeof arg.stack !== "string") return head;
		const frames = arg.stack
			.split("\n")
			.filter((line) => /^\s*at /.test(line))
			.slice(0, STACK_FRAMES)
			.map((line) => line.trim());
		return frames.length ? `${head} | ${frames.join(" | ")}` : head;
	}
	try {
		return JSON.stringify(arg) ?? String(arg);
	} catch {
		return String(arg);
	}
}

// Adds an entry to the log without printing it. Logging must never be the reason something fails, so it never throws.
export function recordLog(level, scope, args) {
	try {
		const withStack = level !== "info";
		let text = sanitize(args.map((arg) => describe(arg, withStack)).join(" "));
		if (text.length > MAX_TEXT) text = `${text.slice(0, MAX_TEXT)}…`;
		const last = entries[entries.length - 1];
		if (last && last.level === level && last.scope === scope && last.text === text) {
			last.count++; // the same line again (a loop that keeps failing) is counted, not repeated
			last.time = Date.now();
			return;
		}
		entries.push({ time: Date.now(), level, scope, text, count: 1 });
		if (entries.length > MAX_ENTRIES) entries.shift();
	} catch {
		// ignore
	}
}

// With a scope: [Synthesis Spicetify][scope] ...
export const debug = (scope, ...args) => {
	recordLog("info", scope, args);
	console.log(`${PREFIX}[${scope}]`, ...args);
};
export const debugError = (scope, ...args) => {
	recordLog("error", scope, args);
	console.error(`${PREFIX}[${scope}]`, ...args);
};
// Without a scope: [Synthesis Spicetify] message ...
export const logInfo = (message, ...args) => {
	recordLog("info", "", [message, ...args]);
	console.log(`${PREFIX} ${message}`, ...args);
};
export const logWarn = (message, ...args) => {
	recordLog("warn", "", [message, ...args]);
	console.warn(`${PREFIX} ${message}`, ...args);
};
export const logError = (message, ...args) => {
	recordLog("error", "", [message, ...args]);
	console.error(`${PREFIX} ${message}`, ...args);
};

const LEVELS = { info: "INFO ", warn: "WARN ", error: "ERROR" };
const pad = (n, width = 2) => String(n).padStart(width, "0");
const clock = (ms) => {
	const d = new Date(ms);
	return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
};

export function getLogText() {
	return entries
		.map((e) => `${clock(e.time)} ${LEVELS[e.level] ?? e.level} ${e.scope ? `[${e.scope}] ` : ""}${e.text}${e.count > 1 ? ` (x${e.count})` : ""}`)
		.join("\n");
}

export const logSize = () => entries.length;

export function clearLog() {
	entries.length = 0;
}

// Spotify has its own scripts on the same window, so an error is taken as ours only when its stack, its message or its
// file name names this extension (the bundle is synthesis-spicetify.js, and the messages start with the prefix).
const OURS = /synthesis[-_ ]?spicetify/i;
export function isOurs(error, filename = "") {
	const stack = typeof error?.stack === "string" ? error.stack : "";
	const message = typeof error?.message === "string" ? error.message : typeof error === "string" ? error : "";
	return OURS.test(stack) || OURS.test(message) || OURS.test(filename);
}

// Errors that nothing caught used to appear only in the devtools. They are only recorded (the browser prints them itself).
export function initErrorLog() {
	window.addEventListener("unhandledrejection", (event) => {
		if (isOurs(event.reason)) recordLog("error", "unhandled", [event.reason]);
	});
	window.addEventListener("error", (event) => {
		if (isOurs(event.error ?? event.message, event.filename)) recordLog("error", "uncaught", [event.error ?? event.message]);
	});
}
