// =============================================================
// ESLint Configuration (flat config format)
// =============================================================
// ESLint checks your code for mistakes — like a spell-checker
// for programming. This file tells ESLint:
//   - We're writing TypeScript (not plain JavaScript)
//   - What rules to enforce (unused variables, etc.)
//   - What files to ignore (node_modules, dist, etc.)
// =============================================================

import eslintJs from "@eslint/js";
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";

export default [
  // Start with ESLint's recommended rules (the basics everyone uses)
  eslintJs.configs.recommended,

  // TypeScript-specific configuration
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      // Turn off the basic "no unused vars" and use TypeScript's version
      // (the basic one doesn't understand TypeScript syntax)
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],

      // Don't allow "any" type — defeats the purpose of TypeScript
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },

  // Tell ESLint to ignore these folders entirely
  {
    ignores: [
      "node_modules/",
      "dist/",
      "infra/migrations/",
      ".fallow/",
      ".agents/",
    ],
  },
];
