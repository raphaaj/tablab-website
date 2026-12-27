import packageJson from '../../package.json';

/** `old` is the Pages Router app (Next.js 14); `new` is the App Router app (Next.js 16+). */
export type AppVersion = 'old' | 'new';

export const LOCAL_PORT = Number(process.env.E2E_PORT || 3100);

export const IS_REMOTE_TARGET = !!process.env.E2E_BASE_URL;

export const BASE_URL = process.env.E2E_BASE_URL || `http://localhost:${LOCAL_PORT}`;

export const APP_VERSION = resolveAppVersion();

function resolveAppVersion(): AppVersion {
  const version = process.env.E2E_APP_VERSION;

  if (version === 'old' || version === 'new') return version;
  if (version) throw new Error(`E2E_APP_VERSION must be "old" or "new", not "${version}".`);

  // Guessing here could silently skip the tests for the new version.
  if (IS_REMOTE_TARGET) {
    throw new Error('Set E2E_APP_VERSION to "old" or "new" when using E2E_BASE_URL.');
  }

  const nextMajorVersion = Number(packageJson.dependencies.next.match(/\d+/)?.[0]);
  return nextMajorVersion >= 16 ? 'new' : 'old';
}
