import { Page } from '@playwright/test';
import { LOCALES, Locale, PAGES, PageName, expectPageUrl, pagePath } from '../../support/pages';
import { expect, test } from '../../support/test';
import { navigationBar, navigationLink, switchLanguage } from './layout';

/** Text that only appears in one page and language. */
const PAGE_TEXT: Record<Locale, Record<PageName, string>> = {
  'pt-BR': {
    home: 'Escreva Tablaturas de Forma Simples',
    editor: 'Indique abaixo a sequência de instruções para geração da tablatura desejada.',
    about: 'A instrução básica é a instrução base do Tablab.',
  },
  'en-US': {
    home: 'Write Tablatures the Easy Way',
    editor:
      'Please provide below the sequence of instructions for generating the desired tablature.',
    about: 'Tablab is a web application designed for writing tablatures conveniently and swiftly.',
  },
};

async function expectPage(page: Page, name: PageName, locale: Locale) {
  await expectPageUrl(page, name, locale);
  await expect(page.getByRole('main').getByText(PAGE_TEXT[locale][name])).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', locale);
}

for (const locale of LOCALES) {
  const otherLocale = LOCALES.find((candidate) => candidate !== locale) as Locale;

  test.describe(`in ${locale}`, () => {
    for (const name of PAGES) {
      test(`${name} opens in the language of the URL`, async ({ page }) => {
        const response = await page.goto(pagePath(name, locale));

        expect(response?.status()).toBe(200);
        // The language must be right in the HTML itself, not only after scripts run.
        expect(await response?.text()).toMatch(new RegExp(`<html[^>]* lang="${locale}"`));
        await expectPage(page, name, locale);
      });

      test(`${name} stays open when switching to ${otherLocale}`, async ({ page, isMobile }) => {
        await page.goto(pagePath(name, locale));

        await switchLanguage(page, locale, otherLocale, isMobile);

        await expectPage(page, name, otherLocale);
      });
    }

    test('the navigation bar leads to every page and highlights the current one', async ({
      page,
      isMobile,
    }) => {
      const bar = navigationBar(page, locale, isMobile);

      const expectHighlighted = async (current: PageName) => {
        // The highlight is only visual: the other links are faded.
        for (const name of PAGES) {
          const link = navigationLink(bar, name, locale);
          if (name === current) await expect(link).toHaveCSS('opacity', '1');
          else await expect(link).not.toHaveCSS('opacity', '1');
        }
      };

      await page.goto(pagePath('home', locale));
      await expectHighlighted('home');

      for (const name of ['editor', 'about', 'home'] as const) {
        await navigationLink(bar, name, locale).click();
        await expectPage(page, name, locale);
        await expectHighlighted(name);
      }
    });

    test('only the bar for the screen size is shown', async ({ page, isMobile }) => {
      await page.goto(pagePath('home', locale));

      await expect(navigationBar(page, locale, isMobile)).toBeVisible();
      await expect(navigationBar(page, locale, !isMobile)).toBeHidden();
    });
  });
}
