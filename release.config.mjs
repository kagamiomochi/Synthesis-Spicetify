// Releases are cut by .github/workflows/release.yml on every push to main.
const types = [
	{ type: "feat", section: "Features" },
	{ type: "fix", section: "Bug Fixes" },
	{ type: "perf", section: "Performance" },
	{ type: "style", section: "Appearance" },
	{ type: "revert", section: "Reverts" },
];

export default {
	branches: ["main"],
	plugins: [
		[
			"@semantic-release/commit-analyzer",
			{
				preset: "conventionalcommits",
				releaseRules: [
					// Custom rules take precedence over the defaults, so `style!:` needs this to stay major.
					{ breaking: true, release: "major" },
					// `style:` is used for user-visible UI changes in this repository.
					{ type: "style", release: "patch" },
				],
			},
		],
		["@semantic-release/release-notes-generator", { preset: "conventionalcommits", presetConfig: { types } }],
		[
			"@semantic-release/exec",
			{
				// Not a template literal: ${nextRelease.version} is expanded by semantic-release.
				prepareCmd:
					"sed -i -E 's|(VERSION = \")[^\"]*\"|\\1v${nextRelease.version}\"|' src/constants.js" +
					" && grep -qF 'VERSION = \"v${nextRelease.version}\"' src/constants.js" +
					" && npm run build",
			},
		],
		[
			"@semantic-release/git",
			{
				assets: ["src/constants.js", "synthesis-spicetify.js"],
				message: "chore: update VERSION to v${nextRelease.version} [skip ci]",
			},
		],
		["@semantic-release/github", { successCommentCondition: false, failCommentCondition: false }],
	],
};
