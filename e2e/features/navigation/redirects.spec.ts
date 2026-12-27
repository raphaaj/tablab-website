import { LOCALES, PAGES, expectPageUrl, pagePath } from '../../support/pages';
import { NEW_ONLY, expect, test } from '../../support/test';
import { switchLanguage } from '../../support/layout';

/** The path of a page without its language prefix, as in links to the old version. */
const UNPREFIXED_PATHS = { home: '/', editor: '/editor', about: '/about' };

test.describe('a URL without a language prefix', { tag: NEW_ONLY }, () => {
  for (const locale of LOCALES) {
    test.describe(`in a browser in ${locale}`, () => {
      test.use({ locale });

      for (const name of PAGES) {
        test(`leads to ${name} in ${locale}`, async ({ page }) => {
          await page.goto(UNPREFIXED_PATHS[name]);

          await expectPageUrl(page, name, locale);
          await expect(page.locator('html')).toHaveAttribute('lang', locale);
        });
      }
    });
  }

  for (const [browserLanguage, locale] of [
    ['en-GB', 'en-US'],
    ['pt-PT', 'pt-BR'],
    ['fr-FR', 'pt-BR'],
    // Unsupported languages that language matching data considers close to English.
    ['af-ZA', 'pt-BR'],
    ['bn-BD', 'pt-BR'],
  ] as const) {
    test.describe(`in a browser in ${browserLanguage}`, () => {
      test.use({ locale: browserLanguage });

      test(`leads to the page in ${locale}`, async ({ page }) => {
        await page.goto(UNPREFIXED_PATHS.about);

        await expectPageUrl(page, 'about', locale);
      });
    });
  }

  for (const [browserLanguage, initial, chosen] of [
    ['en-US', 'en-US', 'pt-BR'],
    ['pt-BR', 'pt-BR', 'en-US'],
    ['fr-FR', 'pt-BR', 'en-US'],
    ['bn-BD', 'pt-BR', 'en-US'],
  ] as const) {
    test.describe(`after choosing ${chosen} in a browser in ${browserLanguage}`, () => {
      test.use({ locale: browserLanguage });

      test(`leads to the page in ${chosen}`, async ({ page, isMobile }) => {
        await page.goto(pagePath('home', initial));
        await switchLanguage(page, initial, chosen, isMobile);

        await page.goto(UNPREFIXED_PATHS.about);

        await expectPageUrl(page, 'about', chosen);
      });
    });
  }

  test.describe('after opening a link in another language', () => {
    test.use({ locale: 'pt-BR' });

    test('still leads to the language of the browser', async ({ page }) => {
      await page.goto(pagePath('home', 'en-US'));

      await page.goto(UNPREFIXED_PATHS.about);

      await expectPageUrl(page, 'about', 'pt-BR');
    });
  });

  test.describe('after choosing a language and reopening the browser', () => {
    test.use({ locale: 'en-US' });

    test('leads to the page in the chosen language', async ({ page, context, isMobile }) => {
      await page.goto(pagePath('home', 'en-US'));
      await switchLanguage(page, 'en-US', 'pt-BR', isMobile);

      // Closing the browser discards the cookies that have no expiry date.
      const cookies = await context.cookies();
      await context.clearCookies();
      await context.addCookies(cookies.filter((cookie) => cookie.expires !== -1));
      await page.goto(UNPREFIXED_PATHS.about);

      await expectPageUrl(page, 'about', 'pt-BR');
    });
  });
});
