import { defaultLocale, SupportedLocale, supportedLocales } from '@/i18n/locales';

/**
 * Selects the supported language that best fits an `Accept-Language` header. A regional variant
 * that isn't supported, such as `en-GB`, selects the supported one of the same language.
 */
export function selectRequestLanguage(acceptLanguage: string | null): SupportedLocale {
  const preferences = parseAcceptLanguage(acceptLanguage ?? '');

  for (const { language, quality } of preferences) {
    // The preferences are sorted, so only refused languages are left.
    if (quality <= 0) break;

    const locale =
      language === '*'
        ? supportedLocales.find(
            (locale) => !preferences.some((other) => isSameLanguage(other.language, locale))
          )
        : supportedLocales.find((locale) => isSameLanguage(language, locale));

    if (locale) return locale;
  }

  return defaultLocale;
}

/** The languages of the header, from the most to the least preferred. */
function parseAcceptLanguage(acceptLanguage: string): { language: string; quality: number }[] {
  return acceptLanguage
    .split(',')
    .map((preference) => {
      const [language, ...parameters] = preference.split(';').map((part) => part.trim());
      const quality = parameters.find((parameter) => /^q=/i.test(parameter))?.slice(2) ?? '1';

      // An invalid quality value refuses the language.
      return { language, quality: Number(quality) || 0 };
    })
    .sort((a, b) => b.quality - a.quality);
}

/** There is only one supported locale per language, so the region makes no difference. */
function isSameLanguage(language: string, locale: SupportedLocale): boolean {
  return baseLanguage(language) === baseLanguage(locale);
}

function baseLanguage(language: string): string {
  return language.split('-')[0].toLowerCase();
}
