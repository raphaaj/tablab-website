import { defineConfig, devices, PlaywrightTestConfig } from '@playwright/test';
import { selectedFeatures } from './e2e/support/features';
import { BASE_URL, IS_REMOTE_TARGET, LOCAL_PORT, USES_PREVIEW_PROXY } from './e2e/support/target';

/** What has to run during the tests: the app, the proxy to a protected preview, or nothing. */
function webServer(): PlaywrightTestConfig['webServer'] {
  if (IS_REMOTE_TARGET && !USES_PREVIEW_PROXY) return undefined;

  return {
    // Always builds, so that the suite can't run against a stale build.
    command: USES_PREVIEW_PROXY
      ? 'node e2e/support/preview-proxy.mts'
      : `pnpm exec next build && pnpm exec next start --port ${LOCAL_PORT}`,
    url: `${BASE_URL}/en-US`,
    timeout: 10 * 60 * 1000,
    // Fails if the port is taken, instead of testing whatever is running there.
    reuseExistingServer: false,
  };
}

export default defineConfig({
  testDir: './e2e/features',
  // Playwright matches the full path, where `home/**` alone would match everything under `/home`.
  testMatch: selectedFeatures().map((feature) => `e2e/features/${feature}/**/*.spec.ts`),
  outputDir: './test-results',
  fullyParallel: true,
  // Fixed, because Playwright's default follows the cores and ignores the memory.
  workers: process.env.CI ? 2 : 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    // Vercel adds a toolbar to its previews, which covers buttons on small screens.
    extraHTTPHeaders: IS_REMOTE_TARGET ? { 'x-vercel-skip-toolbar': '1' } : undefined,
    screenshot: { mode: 'on', fullPage: true },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
      // HTTP requests don't depend on the device, so API tests run once.
      testIgnore: 'e2e/features/api-*/**',
    },
  ],
  webServer: webServer(),
});
