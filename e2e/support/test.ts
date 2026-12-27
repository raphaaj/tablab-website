import { test as base } from '@playwright/test';
import { APP_VERSION } from './target';

/**
 * Marks a test, or a `describe`, as applying only to the new version of the app:
 *
 *     test('redirects /about', { tag: NEW_ONLY }, async ({ page }) => { ... });
 *
 * Tests without it apply to both versions.
 */
export const NEW_ONLY = '@new-only';

export const test = base.extend<{ skipNewOnlyTests: void }>({
  skipNewOnlyTests: [
    async ({}, provide, testInfo) => {
      testInfo.skip(
        APP_VERSION === 'old' && testInfo.tags.includes(NEW_ONLY),
        'Applies to the new version only'
      );
      await provide();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
