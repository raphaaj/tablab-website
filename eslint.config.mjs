import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import { defineConfig, globalIgnores } from 'eslint/config';

// The options of `no-restricted-imports` are replaced, not merged, by a later block that sets the
// rule again, so each block lists every pattern that applies to its files.
const DEEP_MUI_IMPORTS = {
  group: ['@mui/*/*/*', '!@mui/material/test-utils/*'],
  message: 'Import from at most the second level, such as `@mui/material/Button`.',
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
    'next-env.d.ts',
  ]),
  {
    rules: {
      'no-warning-comments': [
        'error',
        { terms: ['todo', 'fixme', 'hack', 'xxx'], location: 'anywhere' },
      ],
    },
  },
  {
    files: ['**/*.{ts,tsx,mjs}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            DEEP_MUI_IMPORTS,
            {
              regex: '(^|/)\\.\\.(/|$)',
              message: 'The files at the root must not import from outside the project.',
            },
          ],
        },
      ],
      '@typescript-eslint/no-unused-vars': ['warn', { ignoreRestSiblings: true }],
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/explicit-member-accessibility': 'error',
      // Members are ordered by kind, then by visibility.
      '@typescript-eslint/member-ordering': [
        'warn',
        {
          default: {
            memberTypes: [
              'public-static-field',
              'protected-static-field',
              'private-static-field',

              'public-static-method',
              'protected-static-method',
              'private-static-method',

              'public-instance-field',
              'public-abstract-field',
              'protected-instance-field',
              'protected-abstract-field',
              'private-instance-field',

              'constructor',

              'public-instance-method',
              'public-abstract-method',
              'protected-instance-method',
              'protected-abstract-method',
              'private-instance-method',
            ],
          },
          interfaces: { memberTypes: ['signature', 'field', 'constructor', 'method'] },
          typeLiterals: { memberTypes: ['signature', 'field', 'constructor', 'method'] },
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx,mjs}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            DEEP_MUI_IMPORTS,
            {
              regex: '^\\.\\.?(/|$)',
              message: 'Import through `@/*`, even from the same folder.',
            },
            {
              regex: '^@e2e/',
              message: 'The app must not depend on the end-to-end tests.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['e2e/**/*.{ts,tsx,mjs}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            DEEP_MUI_IMPORTS,
            {
              regex: '(^|/)\\.\\.(/|$)',
              message:
                'Import shared helpers through `@e2e/support/*`, and files of the same folder through `./`.',
            },
            {
              regex: '^@/',
              message:
                'The end-to-end tests check the app only from the outside, so they must not import from `src/`.',
            },
            {
              regex: '^@e2e/features/',
              message:
                'Import files of the same feature through `./`, and move helpers used by several features to `e2e/support/`.',
            },
          ],
        },
      ],
    },
  },
  eslintConfigPrettier,
]);
