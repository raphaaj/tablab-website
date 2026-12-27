import type { SupportedLocale } from '@/i18n/locales';

export type PageLink = { href: string; name: 'homeLink' | 'editorLink' | 'aboutLink' };

/** The pages, in the order of the bars. The name is a key of the `layout.navigation` texts. */
export const PAGE_LINKS: PageLink[] = [
  { href: '/', name: 'homeLink' },
  { href: '/editor', name: 'editorLink' },
  { href: '/about', name: 'aboutLink' },
];

/** The languages, in the order of the menus. */
export const LANGUAGE_OPTIONS: SupportedLocale[] = ['en-US', 'pt-BR'];

export const GITHUB_REPOSITORY_URL = 'https://github.com/raphael-jorge/tablab-website';

/** The current page stands out because the links to the others are faded. */
export function getPageLinkOpacity(href: string, currentPath: string): number {
  return href === currentPath ? 1 : 0.6;
}
