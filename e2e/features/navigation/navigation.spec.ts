import { Locator, Page } from '@playwright/test';
import { LOCALES, Locale, PAGES, PageName, expectPageUrl, pagePath } from '../../support/pages';
import { NEW_ONLY, expect, test } from '../../support/test';
import {
  brandLink,
  controlsWithTooltip,
  gitHubLink,
  navigationBar,
  navigationLink,
  openLayoutMenu,
  switchLanguage,
} from '../../support/layout';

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

async function expectHighlighted(bar: Locator, current: PageName, locale: Locale) {
  // The highlight is only visual: the other links are faded.
  for (const name of PAGES) {
    const link = navigationLink(bar, name, locale);
    if (name === current) await expect(link).toHaveCSS('opacity', '1');
    else await expect(link).not.toHaveCSS('opacity', '1');
  }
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

      await page.goto(pagePath('home', locale));
      await expectHighlighted(bar, 'home', locale);

      for (const name of ['editor', 'about', 'home'] as const) {
        await navigationLink(bar, name, locale).click();
        await expectPage(page, name, locale);
        await expectHighlighted(bar, name, locale);
      }
    });

    test('the name of the app leads to home', async ({ page, isMobile }) => {
      await page.goto(pagePath('about', locale));
      // On mobile, the name moves when scripts load, just before this bar appears.
      await expect(navigationBar(page, locale, isMobile)).toBeVisible();

      await brandLink(page).click();

      await expectPage(page, 'home', locale);
    });

    test('the GitHub link opens the repository in a new tab', async ({ page, isMobile }) => {
      await page.goto(pagePath('home', locale));
      if (isMobile) await openLayoutMenu(page, locale, isMobile);

      // It isn't followed, so that the test doesn't depend on another site.
      const link = gitHubLink(page, locale);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', 'https://github.com/raphael-jorge/tablab-website');
      await expect(link).toHaveAttribute('target', '_blank');
    });

    test('the controls without text have a tooltip', async ({ page, isMobile }) => {
      await page.goto(pagePath('home', locale));

      for (const { control, tooltip } of controlsWithTooltip(page, locale, isMobile)) {
        const shownTooltip = page.getByRole('tooltip', { name: tooltip, exact: true });
        await expect(shownTooltip).toBeHidden();

        // Hovering has no effect until the page finishes loading its scripts.
        await expect(async () => {
          await page.mouse.move(0, 0);
          await control.hover();
          await expect(shownTooltip).toBeVisible({ timeout: 1000 });
        }).toPass();
      }
    });

    test('only the bar for the screen size is shown', async ({ page, isMobile }) => {
      await page.goto(pagePath('home', locale));

      await expect(navigationBar(page, locale, isMobile)).toBeVisible();
      await expect(navigationBar(page, locale, !isMobile)).toBeHidden();
    });
  });
}

for (const suffix of ['?source=link', '#section', '?source=link#section']) {
  test(`the current page is highlighted when its URL ends in ${suffix}`, async ({
    page,
    isMobile,
  }) => {
    const bar = navigationBar(page, 'pt-BR', isMobile);

    for (const name of PAGES) {
      await page.goto(pagePath(name, 'pt-BR') + suffix);
      await expectHighlighted(bar, name, 'pt-BR');
    }
  });
}

test('the menu closes with Escape or a click outside, staying on the page', async ({
  page,
  isMobile,
}) => {
  const closings = [
    () => page.keyboard.press('Escape'),
    // The top left corner, which no menu covers.
    () => page.mouse.click(5, 5),
  ];
  await page.goto(pagePath('about', 'pt-BR'));

  for (const close of closings) {
    const menuItem = await openLayoutMenu(page, 'pt-BR', isMobile);
    await close();

    await expect(menuItem).toBeHidden();
    await expectPage(page, 'about', 'pt-BR');
  }
});

// The old version shows the desktop bar on every screen until scripts load.
test('loading scripts does not move the page', { tag: NEW_ONLY }, async ({ page, browser }) => {
  const contentTop = async (target: Page) => {
    const box = await target.getByRole('main').boundingBox();
    return box?.y;
  };
  const withoutScripts = await browser.newContext({
    ...test.info().project.use,
    javaScriptEnabled: false,
  });
  const pageWithoutScripts = await withoutScripts.newPage();
  await pageWithoutScripts.goto(pagePath('home', 'pt-BR'));
  const initialTop = await contentTop(pageWithoutScripts);
  await withoutScripts.close();

  await page.goto(pagePath('home', 'pt-BR'), { waitUntil: 'networkidle' });

  expect(await contentTop(page)).toBe(initialTop);
});
