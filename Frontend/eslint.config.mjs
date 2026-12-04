import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default [
    { ignores: ["build/**", "node_modules/**", "test-results/**", "playwright-report/**"] },
    js.configs.recommended,
    ...tseslint.configs.recommended.map((config) => ({ ...config, files: ["**/*.{ts,tsx}"] })),
    { files: ["**/*.{js,jsx,ts,tsx}"], ...react.configs.flat.recommended },
    { files: ["**/*.{js,jsx,ts,tsx}"], ...reactHooks.configs.flat.recommended },
    {
        files: ["**/*.{js,jsx,ts,tsx}"],
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.vitest,
            },
        },
        rules: {
            "react/react-in-jsx-scope": "off",
            "react/prop-types": "off",
            "no-console": "error",
            "react-hooks/exhaustive-deps": "error",
            "max-lines-per-function": [
                "warn",
                { "max": 150, "skipBlankLines": true, "skipComments": true },
            ],
            "max-lines": ["warn", { "max": 300, "skipBlankLines": true, "skipComments": true }],
        },
        settings: { react: { version: "detect" } },
    },
    {
        files: ["src/api/**/*.{js,jsx,ts,tsx}"],
        rules: {
            "no-console": ["error", { allow: ["error", "warn"] }],
        },
    },
    {
        files: ["e2e/**/*.js", "playwright.config.js"],
        languageOptions: { globals: { ...globals.node } },
    },
];
