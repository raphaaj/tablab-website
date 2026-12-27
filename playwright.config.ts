import { defineConfig, devices } from '@playwright/test';
import { selectedFeatures } from './e2e/support/features';
import { BASE_URL, IS_REMOTE_TARGET, LOCAL_PORT } from './e2e/support/target';

export default defineConfig({
  testDir: './e2e/features',
  // Playwright matches the full path, where `home/**` alone would match everything under `/home`.
  testMatch: selectedFeatures().map((feature) => `e2e/features/${feature}/**/*.spec.ts`),
  outputDir: './test-results',
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    // Vercel adds a toolbar to its previews, which covers buttons on small screens.
    extraHTTPHeaders: IS_REMOTE_TARGET ? { 'x-vercel-skip-toolbar': '1' } : undefined,
    screenshot: { mode: 'on', fullPage: true },
    video: 'on',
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
  webServer: IS_REMOTE_TARGET
    ? undefined
    : {
        // Always builds, so that the suite can't run against a stale build.
        command: `pnpm exec next build && pnpm exec next start --port ${LOCAL_PORT}`,
        url: `${BASE_URL}/en-US`,
        timeout: 10 * 60 * 1000,
        // Fails if the port is taken, instead of testing whatever is running there.
        reuseExistingServer: false,
      },
});
