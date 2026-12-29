import type { SupportedLocale } from '@/i18n/locales';

export type PageLink = { href: string; name: 'homeLink' | 'editorLink' | 'aboutLink' };

export const PAGE_LINKS: PageLink[] = [
  { href: '/', name: 'homeLink' },
  { href: '/editor', name: 'editorLink' },
  { href: '/about', name: 'aboutLink' },
];

export const LANGUAGE_OPTIONS: SupportedLocale[] = ['en-US', 'pt-BR'];

export const GITHUB_REPOSITORY_URL = 'https://github.com/raphael-jorge/tablab-website';

export function getPageLinkOpacity(href: string, currentPath: string): number {
  return href === currentPath ? 1 : 0.6;
}
