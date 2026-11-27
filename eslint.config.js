import js from '@eslint/js';
import pluginQuery from '@tanstack/eslint-plugin-query';
import pluginRouter from '@tanstack/eslint-plugin-router';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const layerMessage =
  'Layers only import downwards: routes -> app/features -> shared. See docs/notes/architecture.md.';
const doorMessage =
  'Import a feature through its index.ts (`@/features/<name>`), and its own files by relative ' +
  'path. See docs/notes/architecture.md.';
const textMessage =
  'Visible text is a dictionary key, never a literal: use t() from src/shared/i18n. ' +
  'See docs/rules/code.md.';

// `regex` rather than `group`: it also catches relative escapes such as `../../features/x`.
const upward = (...layers) => {
  const names = layers.join('|');
  return { regex: `^@/(${names})(/|$)|^(\\.\\./)+(${names})(/|$)`, message: layerMessage };
};
const featureDoor = {
  regex: '^@/features/[^/]+/.+|^(\\.\\./)+features/[^/]+/.+',
  message: doorMessage,
};

const testFiles = ['**/*.test.{ts,tsx}', 'src/test/**', 'tests/**'];

export default defineConfig([
  globalIgnores([
    'dist',
    'coverage',
    'node_modules',
    'playwright-report',
    'test-results',
    'public/config.js',
    'src/routeTree.gen.ts',
    'src/shared/api/generated',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      pluginQuery.configs['flat/recommended'],
      pluginRouter.configs['flat/recommended'],
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      // TanStack Router navigates by throwing redirect() and notFound().
      '@typescript-eslint/only-throw-error': 'off',
      // The generated API types are the alarm for a backend change: never silence the compiler.
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': 'allow-with-description',
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-check': false,
        },
      ],
      // A confirmation or an error is a dialog of the component system. See docs/rules/code.md.
      'no-alert': 'error',
    },
  },
  {
    files: ['*.config.ts', 'tests/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    // Every request goes through src/shared/api, which owns the base URL, the token and ApiError.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/shared/api/**', ...testFiles],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'fetch',
          message:
            'Call the backend through src/shared/api (the generated client or http()). ' +
            'See docs/rules/code.md.',
        },
      ],
    },
  },
  {
    files: ['src/**/*.tsx'],
    ignores: testFiles,
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: 'JSXText[value=/\\S/]', message: textMessage },
        {
          selector: ':matches(JSXElement, JSXFragment) > JSXExpressionContainer > Literal',
          message: textMessage,
        },
        {
          selector:
            'JSXAttribute[name.name=/^(aria-label|title|placeholder|alt)$/] > Literal[value=/\\S/]',
          message: textMessage,
        },
      ],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [upward('app', 'features', 'routes')] }],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [upward('app', 'routes'), featureDoor] }],
    },
  },
  {
    files: ['src/routes/**/*.{ts,tsx}', 'src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [featureDoor] }],
    },
  },
]);
