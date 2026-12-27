import { Locator, Page } from '@playwright/test';
import { LOCALES, Locale, expectPageUrl, pagePath } from '../../support/pages';
import { expect, test } from '../../support/test';
import { RIFFS, readBlocks } from './riffs';

const TEXT: Record<
  Locale,
  Record<'title' | 'description' | 'editor' | 'about' | 'block', string>
> = {
  'pt-BR': {
    title: 'Escreva Tablaturas de Forma Simples',
    description:
      'Uma aplicação web para escrever tablaturas de maneira prática e rápida. Tablab apresenta funções que te permitem declarar instruções de forma simples e objetiva.',
    editor: 'Ir para o editor',
    about: 'Saiba mais',
    block: 'bloco de tablatura 1',
  },
  'en-US': {
    title: 'Write Tablatures the Easy Way',
    description:
      'A web application to write tablatures quickly and easily. It presents functions that allow you to declare instructions simply and objectively.',
    editor: 'Go to editor',
    about: 'Learn more',
    block: 'tablature block 1',
  },
};

/** Every riff fits in a single block. */
function riffBlocks(page: Page, locale: Locale): Locator {
  return page.getByRole('main').getByRole('table', { name: TEXT[locale].block, exact: true });
}

async function readRiffs(page: Page, locale: Locale): Promise<string[][]> {
  const blocks = riffBlocks(page, locale);
  // The riffs are chosen in the browser, so they appear after the page loads.
  await expect(blocks).toHaveCount(3);
  return readBlocks(blocks);
}

for (const locale of LOCALES) {
  const text = TEXT[locale];

  test.describe(`in ${locale}`, () => {
    test('shows the title and the description', async ({ page }) => {
      await page.goto(pagePath('home', locale));

      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(text.title);
      await expect(main.getByText(text.description, { exact: true })).toBeVisible();
    });

    test('shows three different riffs', async ({ page }) => {
      await page.goto(pagePath('home', locale));

      const shown = await readRiffs(page, locale);

      const known = Object.values(RIFFS);
      for (const riff of shown) expect(known).toContainEqual(riff);
      expect(new Set(shown.map((riff) => riff.join('\n'))).size).toBe(3);
      for (const block of await riffBlocks(page, locale).all()) await expect(block).toBeVisible();
    });

    test('the buttons lead to the editor and to About', async ({ page }) => {
      for (const name of ['editor', 'about'] as const) {
        await page.goto(pagePath('home', locale));
        await page.getByRole('main').getByRole('link', { name: text[name], exact: true }).click();
        await expectPageUrl(page, name, locale);
      }
    });
  });
}

test('the riffs change between visits', async ({ page }) => {
  const visit = async () => {
    await page.goto(pagePath('home', 'en-US'));
    return (await readRiffs(page, 'en-US')).map((riff) => riff[0]).sort();
  };

  const first = await visit();

  // The same three can come up again by chance, but not on every one of these visits.
  await expect.poll(visit, { intervals: [0], timeout: 20_000 }).not.toEqual(first);
});

test('the riffs appear without errors in the browser', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto(pagePath('home', 'pt-BR'));
  await readRiffs(page, 'pt-BR');

  expect(errors).toEqual([]);
});
