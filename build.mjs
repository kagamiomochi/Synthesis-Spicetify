// Bundles src/ into synthesis-spicetify.js, the single file that Spicetify and the Marketplace load.
import { build, context } from "esbuild";

const options = {
	entryPoints: ["src/main.js"],
	outfile: "synthesis-spicetify.js",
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
			"// Generated from src/ by `npm run build`. Edit the files in src/, not this one.",
		].join("\n"),
	},
};

if (process.argv.includes("--watch")) {
	const ctx = await context(options);
	await ctx.watch();
	console.log("watching src/ ...");
} else {
	await build(options);
}
