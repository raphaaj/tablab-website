import { defaultLocale, supportedLocales } from '@/i18n/locales';
import { defineRouting } from 'next-intl/routing';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export const routing = defineRouting({
  locales: supportedLocales,
  defaultLocale,
  // Without an age, the chosen language would be forgotten when the browser is closed.
  localeCookie: { maxAge: ONE_YEAR_IN_SECONDS },
});
