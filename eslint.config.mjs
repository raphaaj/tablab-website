import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import { defineConfig, globalIgnores } from 'eslint/config';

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
    files: ['**/*.{ts,tsx,mjs}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['@mui/*/*/*', '!@mui/material/test-utils/*'] },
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
    files: ['e2e/features/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@playwright/test',
              importNames: ['test', 'expect'],
              message: 'Import them from e2e/support/test, which applies the NEW_ONLY marker.',
            },
          ],
        },
      ],
    },
  },
  eslintConfigPrettier,
]);
