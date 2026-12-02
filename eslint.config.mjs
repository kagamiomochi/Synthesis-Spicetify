import globals from "globals";

export default [
	{
		files: ["src/**/*.js"],
		languageOptions: {
			ecmaVersion: 2022,
			sourceType: "module",
			globals: { ...globals.browser, Spicetify: "readonly" },
		},
		rules: {
			"no-undef": "error",
			"no-unused-vars": ["warn", { args: "none", caughtErrors: "none" }],
			"no-import-assign": "error",
			"no-const-assign": "error",
			"no-redeclare": "error",
			"no-shadow-restricted-names": "error",
			// A top-level value must be defined before module-level code uses it (functions are hoisted).
			"no-use-before-define": ["error", { functions: false, classes: true, variables: false }],
		},
	},
];
