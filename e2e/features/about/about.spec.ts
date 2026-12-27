import { LOCALES, Locale, expectPageUrl, pagePath } from '../../support/pages';
import { NEW_ONLY, expect, test } from '../../support/test';
import {
  expectHighlighted,
  expectScrolledTo,
  readExamplesTables,
  sectionHeading,
  tableOfContents,
} from './about-page';
import { EXAMPLES_TABLES } from './examples';
import { SECTIONS } from './sections';

const TEXT: Record<Locale, { copied: string; goToEditor: string; techniquesTable: string }> = {
  'pt-BR': {
    copied: 'Copiado para a área de transferência.',
    goToEditor: 'Ir para o Editor',
    techniquesTable:
      'Exemplos de instruções básicas com indicação de técnica e seus resultados na tablatura',
  },
  'en-US': {
    copied: 'Copied to the clipboard.',
    goToEditor: 'Go to Editor',
    techniquesTable:
      'Examples of basic instructions with technique indication and their outcomes in the tablature',
  },
};

for (const locale of LOCALES) {
  const sections = SECTIONS[locale];
  const path = pagePath('about', locale);

  test.describe(`in ${locale}`, () => {
    test('explains every section', async ({ page }) => {
      await page.goto(path);

      const main = page.getByRole('main');
      await expect(main.getByRole('heading')).toHaveText(sections.map(({ name }) => name));
      for (const { explanations, syntaxes } of sections) {
        for (const explanation of explanations) {
          await expect(main.getByText(explanation)).toBeVisible();
        }
        for (const syntax of syntaxes) {
          const code = main.getByRole('code').filter({ hasText: exactly(syntax) });
          await expect(code).toBeVisible();
        }
      }
    });

    test('every section can be opened by its link', async ({ page }) => {
      for (const section of sections) {
        // Without leaving the page first, only the fragment would change.
        await page.goto('about:blank');
        await page.goto(`${path}#${section.anchor}`);

        await expect(page.locator(`[id="${section.anchor}"]`)).toHaveCount(1);
        await expectScrolledTo(page, section);
      }
    });

    test('every example shows its instructions next to the resulting block', async ({ page }) => {
      await page.goto(path);

      expect(await readExamplesTables(page)).toEqual(EXAMPLES_TABLES[locale]);
    });

    // The old app names this table in Portuguese in both languages.
    test(
      'names the table of techniques in the page language',
      { tag: NEW_ONLY },
      async ({ page }) => {
        await page.goto(path);

        await expect(
          page.getByRole('table', { name: TEXT[locale].techniquesTable, exact: true })
        ).toBeVisible();
      }
    );

    test('copies an instruction and confirms it', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.goto(path);

      const main = page.getByRole('main');
      const confirmation = page.getByText(TEXT[locale].copied, { exact: true });
      const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

      const example = main.getByRole('button', { name: '3-7\\5', exact: true });
      // Retries the click, which has no effect until the page finishes loading its scripts.
      await expect(async () => {
        await example.click();
        await expect(confirmation).toBeVisible({ timeout: 1000 });
      }).toPass();
      expect(await clipboard()).toBe('3-7\\5');

      await main.getByRole('button', { name: 'r(2) { repeat(3) { 1-0 2-0 } 3-0 }' }).click();
      await expect.poll(clipboard).toBe('r(2) { repeat(3) { 1-0 2-0 } 3-0 }');
    });

    test('the button at the end leads to the editor', async ({ page }) => {
      await page.goto(path);

      const button = page
        .getByRole('main')
        .getByRole('link', { name: TEXT[locale].goToEditor, exact: true });
      const lastHeading = sectionHeading(page, sections[sections.length - 1]);
      const top = async (target: typeof button) => (await target.boundingBox())?.y ?? NaN;
      expect(await top(button)).toBeGreaterThan(await top(lastHeading));

      await button.click();
      await expectPageUrl(page, 'editor', locale);
    });

    test('the table of contents is only shown on larger screens', async ({ page }) => {
      const contents = tableOfContents(page, locale);

      // Starting wide proves that the table of contents has loaded, and is hidden by the resize.
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path);
      await expect(contents.getByRole('link')).toHaveText(sections.map(({ name }) => name));

      for (const width of [768, 412]) {
        await page.setViewportSize({ width, height: 800 });
        await expect(contents).toBeHidden();
        await expect(sectionHeading(page, sections[0])).toBeVisible();
      }
    });

    test.describe('table of contents', () => {
      test.skip(({ isMobile }) => isMobile, 'Hidden on small screens');

      // The old app only fills it after its scripts run.
      test.describe('without scripts', { tag: NEW_ONLY }, () => {
        test.use({ javaScriptEnabled: false });

        test('is already in the page', async ({ page }) => {
          await page.goto(path);

          await expect(tableOfContents(page, locale).getByRole('link')).toHaveText(
            sections.map(({ name }) => name)
          );
        });
      });

      test('its links lead to the sections', async ({ page }) => {
        await page.goto(path);
        const contents = tableOfContents(page, locale);

        // Backwards, so that every link has to move the page, even the first one.
        for (const section of [...sections].reverse()) {
          await contents.getByRole('link', { name: section.name, exact: true }).click();

          await expect.poll(() => new URL(page.url()).hash).toBe(`#${section.anchor}`);
          await expectPageUrl(page, 'about', locale);
          await expectScrolledTo(page, section);
          await expectHighlighted(contents, section);
        }
      });

      // The old version compares positions exactly, but some browsers stop a fraction of a pixel
      // short of the end, such as when the page is zoomed. The one used here never does, so it is
      // made to report such a position.
      test(
        'highlights the last section when the end is a fraction of a pixel away',
        { tag: NEW_ONLY },
        async ({ page }) => {
          await page.addInitScript(() => {
            const { get } = Object.getOwnPropertyDescriptor(window, 'scrollY')!;
            const scrollY = () => Math.max(0, get!.call(window) - 0.5);
            Object.defineProperty(window, 'scrollY', { get: scrollY });
          });
          // Tall enough for an earlier heading to be closer to the top at the end of the page.
          await page.setViewportSize({ width: 1280, height: 1200 });
          await page.goto(path);
          const contents = tableOfContents(page, locale);
          await expectHighlighted(contents, sections[0]);

          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

          await expectHighlighted(contents, sections[sections.length - 1]);
        }
      );

      test('highlights the section being read', async ({ page }) => {
        await page.goto(path);
        const contents = tableOfContents(page, locale);
        await expectHighlighted(contents, sections[0]);

        await page.mouse.move(640, 400);
        for (const section of [...sections, ...[...sections].reverse()]) {
          const box = await sectionHeading(page, section).boundingBox();
          await page.mouse.wheel(0, box?.y ?? 0);

          await expectScrolledTo(page, section);
          await expectHighlighted(contents, section);
        }
      });
    });
  });
}

function exactly(text: string): RegExp {
  return new RegExp(`^${text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')}$`);
}
