import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { locale as rootLocale } from 'next/root-params';
import { routing } from '@/i18n/routing';

export default getRequestConfig(async ({ locale: explicitLocale }) => {
  // Root params can't be read in route handlers, which must pass the locale explicitly.
  const requestedLocale = explicitLocale ?? (await rootLocale());
  const locale = hasLocale(routing.locales, requestedLocale)
    ? requestedLocale
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`@/i18n/translations/${locale}.json`)).default,
  };
});
