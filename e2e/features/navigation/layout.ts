import { Locator, Page } from '@playwright/test';
import { Locale, PageName } from '../../support/pages';
import { expect } from '../../support/test';

interface LayoutLabels {
  links: Record<PageName, string>;
  options: string;
  language: string;
  changeLanguage: string;
  languages: Record<Locale, string>;
}

const LABELS: Record<Locale, LayoutLabels> = {
  'pt-BR': {
    links: { home: 'Ir para o início', editor: 'Ir para o editor', about: 'Saber mais' },
    options: 'Alternar exibição do menu de opções',
    language: 'Idioma',
    changeLanguage: 'Alterar idioma',
    languages: { 'pt-BR': 'Português', 'en-US': 'Inglês' },
  },
  'en-US': {
    links: { home: 'Go to homepage', editor: 'Go to editor', about: 'Learn more' },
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

export async function switchLanguage(page: Page, from: Locale, to: Locale, isMobile: boolean) {
  const labels = LABELS[from];

  if (isMobile) {
    const languageButton = page.getByRole('button', { name: labels.language, exact: true });
    await openMenu(page.getByRole('button', { name: labels.options }), languageButton);
    await languageButton.click();
    await page.getByRole('link', { name: labels.languages[to], exact: true }).click();
  } else {
    const option = page.getByRole('menuitem', { name: labels.languages[to], exact: true });
    await openMenu(page.getByRole('button', { name: labels.changeLanguage }), option);
    await option.click();
  }

  // The current app leaves the menu open, which hides the page from assistive technology and from
  // role locators. That isn't part of what is being tested, so the menu is closed either way.
  await expect(page.locator('html')).toHaveAttribute('lang', to);
  await page.keyboard.press('Escape');
}

/** Retries the click, which has no effect until the page finishes loading its scripts. */
async function openMenu(button: Locator, menuContent: Locator) {
  await expect(async () => {
    if (!(await menuContent.isVisible())) await button.click({ timeout: 1000 });
    await expect(menuContent).toBeVisible({ timeout: 1000 });
  }).toPass();
}
