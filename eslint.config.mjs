// =============================================================
// ESLint Configuration (flat config format)
// =============================================================
// ESLint checks your code for mistakes — like a spell-checker
// for programming. This file tells ESLint:
//   - We're writing TypeScript (not plain JavaScript)
//   - What rules to enforce (unused variables, etc.)
//   - What files to ignore (node_modules, dist, etc.)
// =============================================================

import eslintJs from '@eslint/js';
import tsParser from '@typescript-eslint/parser';
import tsPlugin from '@typescript-eslint/eslint-plugin';

export default [
  // Start with ESLint's recommended rules (the basics everyone uses)
  eslintJs.configs.recommended,

  // TypeScript-specific configuration
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsParser,
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    rules: {
      // Turn off the basic "no unused vars" and use TypeScript's version
      // (the basic one doesn't understand TypeScript syntax)
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],

      // Don't allow "any" type — defeats the purpose of TypeScript
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },

  // Node.js globals for server-side code.
  // ESLint doesn't know about Node built-ins (process, console, etc.)
  // by default, so we declare them here for backend files.
  {
    files: ['apps/bff/**/*.ts', 'infra/**/*.ts'],
    languageOptions: {
      globals: {
        process: 'readonly',
        console: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        Buffer: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        URL: 'readonly',
      },
    },
  },

  // Browser globals for frontend code
  {
    files: ['apps/web/**/*.ts', 'apps/web/**/*.tsx'],
    languageOptions: {
      globals: {
        document: 'readonly',
        window: 'readonly',
        console: 'readonly',
        React: 'readonly',
        fetch: 'readonly',
        URL: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
      },
    },
  },

  // Tell ESLint to ignore these folders entirely
  {
    ignores: ['node_modules/', 'dist/', 'infra/migrations/', '.fallow/', '.agents/'],
  },
];
