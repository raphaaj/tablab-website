import { Page, expect } from '@playwright/test';

export const LOCALES = ['pt-BR', 'en-US'] as const;
export type Locale = (typeof LOCALES)[number];

const PAGE_PATHS = { home: '', editor: '/editor', about: '/about' };
export type PageName = keyof typeof PAGE_PATHS;
export const PAGES = Object.keys(PAGE_PATHS) as PageName[];

/** The language-prefixed path of a page, to be used with `page.goto`. */
export function pagePath(name: PageName, locale: Locale): string {
  return `/${locale}${PAGE_PATHS[name]}`;
}

/** Expects the browser to be at a page, in a language. Query strings and fragments are ignored. */
export async function expectPageUrl(page: Page, name: PageName, locale: Locale): Promise<void> {
  await expect
    .poll(() => new URL(page.url()).pathname, { message: `URL of ${name} in ${locale}` })
    .toBe(pagePath(name, locale));
}
