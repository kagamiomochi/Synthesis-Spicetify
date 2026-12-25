// Bundles src/ into synthesis-spicetify.js, the single file that Spicetify and the Marketplace load.
// A normal build only bundles. Pass --apply (`npm run apply`) to also copy the bundle
// into Spicetify's Extensions folder, register it in `extensions` if needed, and run `spicetify apply`.
import { build, context } from "esbuild";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, realpathSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const OUTFILE = "synthesis-spicetify.js";

const options = {
	entryPoints: ["src/main.js"],
	outfile: OUTFILE,
	bundle: true,
	format: "iife",
	target: "es2022",
	charset: "utf8",
	loader: { ".css": "text" },
	legalComments: "none",
	banner: {
		js: [
			"// NAME: Synthesis Spicetify",
			"// AUTHOR: kagamiomochi",
			"// DESCRIPTION: Transcending all musical boundaries.",
			"// SPDX-License-Identifier: GPL-3.0-only",
			"// Generated from src/ by `npm run build`. Edit the files in src/, not this one.",
		].join("\n"),
	},
};

// Run spicetify with inherited stdio; exits the process on failure.
function spicetify(args, { capture = false } = {}) {
	const res = spawnSync("spicetify", args, {
		stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
		encoding: "utf8",
		shell: process.platform === "win32",
	});
	if (res.error?.code === "ENOENT") {
		console.error("spicetify not found in PATH. Install it, or run `npm run build` instead.");
		process.exit(1);
	}
	if (res.status !== 0) {
		console.error(`spicetify ${args.join(" ")} failed (exit ${res.status}).`);
		process.exit(res.status ?? 1);
	}
	return res.stdout?.trim();
}

// Copy the bundle into <spicetify userdata>/Extensions, register it, then apply.
function install() {
	const userdata = spicetify(["path", "userdata"], { capture: true });
	const extDir = join(userdata, "Extensions");
	const dest = join(extDir, OUTFILE);
	const src = resolve(OUTFILE);

	mkdirSync(extDir, { recursive: true });
	// Skip the copy when Extensions already points at this file (e.g. a symlink).
	if (existsSync(dest) && realpathSync(dest) === realpathSync(src)) {
		console.log(`${dest} is linked to the build output, skipping copy.`);
	} else {
		copyFileSync(src, dest);
		console.log(`copied -> ${dest}`);
	}
	// `spicetify config extensions` prints the registered extensions, one per line.
	const registered = spicetify(["config", "extensions"], { capture: true })
		.split(/\r?\n/)
		.map((line) => line.trim());
	if (!registered.includes(OUTFILE)) {
		spicetify(["config", "extensions", OUTFILE]);
	}
	spicetify(["apply"]);
}

if (process.argv.includes("--watch")) {
	const ctx = await context(options);
	await ctx.watch();
	console.log("watching src/ ...");
} else {
	await build(options);
	if (process.argv.includes("--apply")) {
		install();
	}
}
