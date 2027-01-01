import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";

export default [
    { ignores: ["dist/", "coverage/"] },
    { settings: { react: { version: "detect" } } },
    js.configs.recommended,
    react.configs.flat.recommended,
    react.configs.flat["jsx-runtime"],
    jsxA11y.flatConfigs.recommended,
    reactHooks.configs.flat.recommended,
    {
        files: ["src/**/*.{js,jsx}"],
        plugins: { "react-refresh": reactRefresh },
        languageOptions: { globals: globals.browser },
        rules: {
            "react-refresh/only-export-components": "error",
            // Plain JavaScript project without runtime prop validation.
            "react/prop-types": "off",
        },
    },
    {
        // Route definitions and test helpers are not hot-reloaded components.
        files: ["src/routes.jsx", "src/test/**"],
        rules: { "react-refresh/only-export-components": "off" },
    },
    {
        files: ["*.config.js"],
        languageOptions: { globals: globals.node },
    },
];
