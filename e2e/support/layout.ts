import { Locator, Page, expect } from '@playwright/test';
import { Locale, PAGES, PageName } from './pages';

interface LayoutLabels {
  links: Record<PageName, string>;
  gitHub: string;
  options: string;
  language: string;
  changeLanguage: string;
  languages: Record<Locale, string>;
}

/** The tooltips of the mobile bar. Those of the desktop bar repeat the label of their control. */
const MOBILE_TOOLTIPS: Record<Locale, { links: Record<PageName, string>; options: string }> = {
  'pt-BR': { links: { home: 'Início', editor: 'Editor', about: 'Sobre' }, options: 'Mais opções' },
  'en-US': { links: { home: 'Home', editor: 'Editor', about: 'About' }, options: 'More options' },
};

const LABELS: Record<Locale, LayoutLabels> = {
  'pt-BR': {
    links: { home: 'Ir para o início', editor: 'Ir para o editor', about: 'Saber mais' },
    gitHub: 'Verificar repositório no GitHub',
    options: 'Alternar exibição do menu de opções',
    language: 'Idioma',
    changeLanguage: 'Alterar idioma',
    languages: { 'pt-BR': 'Português', 'en-US': 'Inglês' },
  },
  'en-US': {
    links: { home: 'Go to homepage', editor: 'Go to editor', about: 'Learn more' },
    gitHub: 'Check repository on GitHub',
    options: 'Toggle options menu',
    language: 'Language',
    changeLanguage: 'Change language',
    languages: { 'pt-BR': 'Portuguese', 'en-US': 'English' },
  },
};

/** The bar with the page links: at the top on desktop, at the bottom on mobile. */
export function navigationBar(page: Page, locale: Locale, isMobile: boolean): Locator {
  const labels = LABELS[locale];

  return isMobile
    ? page.getByRole('banner').filter({ has: page.getByRole('button', { name: labels.options }) })
    : page.getByRole('navigation').filter({
        has: page.getByRole('link', { name: labels.links.home, exact: true }),
      });
}

export function navigationLink(bar: Locator, name: PageName, locale: Locale): Locator {
  return bar.getByRole('link', { name: LABELS[locale].links[name], exact: true });
}

/** The name of the app, in the top bar. */
export function brandLink(page: Page): Locator {
  return page.getByRole('banner').getByRole('link', { name: 'Tablab', exact: true });
}

/** On mobile, the link is in the options menu, which has to be open. */
export function gitHubLink(page: Page, locale: Locale): Locator {
  return page.getByRole('link', { name: LABELS[locale].gitHub, exact: true });
}

/** The controls that show a tooltip, with its text. */
export function controlsWithTooltip(page: Page, locale: Locale, isMobile: boolean) {
  const labels = LABELS[locale];
  const bar = navigationBar(page, locale, isMobile);

  if (!isMobile) {
    return [
      { control: gitHubLink(page, locale), tooltip: labels.gitHub },
      {
        control: page.getByRole('button', { name: labels.changeLanguage }),
        tooltip: labels.changeLanguage,
      },
    ];
  }

  const { links, options } = MOBILE_TOOLTIPS[locale];
  return [
    ...PAGES.map((name) => ({
      control: navigationLink(bar, name, locale),
      tooltip: links[name],
    })),
    { control: bar.getByRole('button', { name: labels.options }), tooltip: options },
  ];
}

/** An item of the menu that `openLayoutMenu` opens, found only while it is open. */
function layoutMenuItem(page: Page, locale: Locale, isMobile: boolean): Locator {
  const labels = LABELS[locale];

  return isMobile
    ? page.getByRole('button', { name: labels.language, exact: true })
    : page.getByRole('menuitem', { name: labels.languages[locale], exact: true });
}

/** Opens the language menu on desktop, or the options menu on mobile, and returns an item of it. */
export async function openLayoutMenu(
  page: Page,
  locale: Locale,
  isMobile: boolean
): Promise<Locator> {
  const labels = LABELS[locale];
  const button = page.getByRole('button', {
    name: isMobile ? labels.options : labels.changeLanguage,
  });
  const item = layoutMenuItem(page, locale, isMobile);

  await openMenu(button, item);
  return item;
}

export async function switchLanguage(page: Page, from: Locale, to: Locale, isMobile: boolean) {
  const labels = LABELS[from];

  if (isMobile) {
    const languageButton = await openLayoutMenu(page, from, isMobile);
    await languageButton.click();
    await page.getByRole('link', { name: labels.languages[to], exact: true }).click();
  } else {
    await openLayoutMenu(page, from, isMobile);
    await page.getByRole('menuitem', { name: labels.languages[to], exact: true }).click();
  }

  await expect(page.locator('html')).toHaveAttribute('lang', to);
  // Switching replaces the whole page, menu included. An open one would hide the rest of the page
  // from role locators.
  await expect(layoutMenuItem(page, to, isMobile)).toHaveCount(0);
}

/** Retries the click, which has no effect until the page finishes loading its scripts. */
async function openMenu(button: Locator, menuContent: Locator) {
  await expect(async () => {
    if (!(await menuContent.isVisible())) await button.click({ timeout: 1000 });
    await expect(menuContent).toBeVisible({ timeout: 1000 });
  }).toPass();
}
