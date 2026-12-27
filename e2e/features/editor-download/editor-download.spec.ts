import { readFile } from 'fs/promises';
import { LOCALES, Locale } from '../../support/pages';
import { expect, NEW_ONLY, test } from '../../support/test';
import { EditorPage } from '../../support/editor-page';
import { navigationBar, navigationLink, switchLanguage } from '../../support/layout';

const DOWNLOAD_ENDPOINT = '**/api/tablature/download';

const MESSAGES = {
  'pt-BR': {
    download: 'Salvar tablatura',
    failure: 'Falha ao salvar tablatura',
    tryAgain: 'Por favor, tente novamente em alguns instantes.',
  },
  'en-US': {
    download: 'Download tablature',
    failure: 'Failed to download tablature',
    tryAgain: 'Please, try again in a few seconds.',
  },
} satisfies Record<Locale, Record<string, string>>;

for (const locale of LOCALES) {
  const messages = MESSAGES[locale];

  test.describe(`in ${locale}`, () => {
    test('saves the tablature on screen as a PDF', async ({ page }) => {
      const editor = new EditorPage(page, locale);
      const downloadButton = editor.main.getByRole('button', { name: messages.download });
      await editor.open();
      await expect(downloadButton).toBeHidden();

      await editor.showOptions();
      await editor.title.fill('Song of the Test');
      await editor.observations.fill('Played slowly');
      await editor.select(editor.numberOfStrings, 7);
      await editor.select(editor.initialSpacing, 2);
      await editor.compile('1-0 7-3');
      await editor.rowsOfBlock(1);
      // Only what was compiled is downloaded, not later changes to the form.
      await editor.title.fill('Another title');

      const request = page.waitForRequest(DOWNLOAD_ENDPOINT);
      const downloading = page.waitForEvent('download');
      await downloadButton.click();

      // The text of the PDF is covered by the API tests. Here, that the right one is requested.
      expect(await (await request).headerValue('Accept-Language')).toBe(locale);
      expect((await request).postDataJSON()).toMatchObject({
        instructions: '1-0 7-3',
        title: 'Song of the Test',
        observations: 'Played slowly',
        numberOfStrings: 7,
        initialSpacing: 2,
      });
      const download = await downloading;
      expect(download.suggestedFilename()).toBe('tablature.pdf');
      const file = await readFile(await download.path(), 'latin1');
      expect(file).toMatch(/^%PDF-/);
      expect(file.trimEnd()).toMatch(/%%EOF$/);
    });

    test('shows a notification when the download fails', async ({ page }) => {
      const editor = new EditorPage(page, locale);
      const downloadButton = editor.main.getByRole('button', { name: messages.download });
      await editor.open();
      await editor.compile('1-0');

      await page.route(DOWNLOAD_ENDPOINT, (route) => route.fulfill({ status: 500, json: {} }));
      await downloadButton.click();

      const notification = page.getByRole('alert').filter({ hasText: messages.failure });
      await expect(notification).toBeVisible();
      await expect(notification).toContainText(messages.tryAgain);

      // The tablature is still there, and can be downloaded again.
      await editor.rowsOfBlock(1);
      await page.unroute(DOWNLOAD_ENDPOINT);
      const downloading = page.waitForEvent('download');
      await downloadButton.click();
      expect((await downloading).suggestedFilename()).toBe('tablature.pdf');
    });
  });
}

// The old version says "salvar a tablature".
test('explains a failure without mixing languages', { tag: NEW_ONLY }, async ({ page }) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();
  await editor.compile('1-0');

  await page.route(DOWNLOAD_ENDPOINT, (route) => route.fulfill({ status: 500, json: {} }));
  await editor.main.getByRole('button', { name: MESSAGES['pt-BR'].download }).click();

  await expect(
    page.getByRole('alert').filter({ hasText: MESSAGES['pt-BR'].failure })
  ).toContainText(
    'Ocorreu um erro inesperado ao salvar a tablatura. Por favor, tente novamente em alguns instantes.'
  );
});

test('ignores repeated clicks while downloading', async ({ page }) => {
  const editor = new EditorPage(page, 'pt-BR');
  const downloadButton = editor.main.getByRole('button', { name: MESSAGES['pt-BR'].download });
  await editor.open();
  await editor.compile('1-0');

  let requests = 0;
  let respond = () => {};
  const held = new Promise<void>((resolve) => (respond = resolve));
  await page.route(DOWNLOAD_ENDPOINT, async (route) => {
    requests += 1;
    await held;
    await route.continue();
  });
  const downloading = page.waitForEvent('download');
  // Near the corner, because the progress indicator covers the middle after the first click.
  await downloadButton.dblclick({ position: { x: 5, y: 5 } });

  await expect(downloadButton).toBeDisabled();
  await expect(editor.main.getByRole('progressbar')).toBeVisible();
  respond();

  await downloading;
  await expect(downloadButton).toBeEnabled();
  await expect(editor.main.getByRole('progressbar')).toBeHidden();
  expect(requests).toBe(1);
});

test('finishes downloading after switching language', async ({ page, isMobile }) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();
  await editor.compile('1-0');

  let requests = 0;
  let respond = () => {};
  const held = new Promise<void>((resolve) => (respond = resolve));
  await page.route(DOWNLOAD_ENDPOINT, async (route) => {
    requests += 1;
    await held;
    await route.continue();
  });
  const downloading = page.waitForEvent('download');
  await editor.main.getByRole('button', { name: MESSAGES['pt-BR'].download }).click();
  await switchLanguage(page, 'pt-BR', 'en-US', isMobile);

  const downloadButton = editor.main.getByRole('button', { name: MESSAGES['en-US'].download });
  await expect(downloadButton).toBeDisabled();
  respond();

  await downloading;
  await expect(downloadButton).toBeEnabled();
  expect(requests).toBe(1);
});

test('explains a failure in the language switched to while downloading', async ({
  page,
  isMobile,
}) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();
  await editor.compile('1-0');

  let respond = () => {};
  const held = new Promise<void>((resolve) => (respond = resolve));
  await page.route(DOWNLOAD_ENDPOINT, async (route) => {
    await held;
    await route.fulfill({ status: 500, json: {} });
  });
  await editor.main.getByRole('button', { name: MESSAGES['pt-BR'].download }).click();
  await switchLanguage(page, 'pt-BR', 'en-US', isMobile);
  respond();

  await expect(
    page.getByRole('alert').filter({ hasText: MESSAGES['en-US'].failure })
  ).toBeVisible();
});

test('finishes downloading after leaving the editor', async ({ page, isMobile }) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();
  await editor.compile('1-0');

  let respond = () => {};
  const held = new Promise<void>((resolve) => (respond = resolve));
  await page.route(DOWNLOAD_ENDPOINT, async (route) => {
    await held;
    await route.continue();
  });
  const downloading = page.waitForEvent('download');
  await editor.main.getByRole('button', { name: MESSAGES['pt-BR'].download }).click();
  await navigationLink(navigationBar(page, 'pt-BR', isMobile), 'about', 'pt-BR').click();
  await expect(editor.instructions).toBeHidden();
  respond();

  expect((await downloading).suggestedFilename()).toBe('tablature.pdf');
});

// The old version explains it in the language in use when the download started.
test(
  'explains a failure after leaving the editor and switching language',
  { tag: NEW_ONLY },
  async ({ page, isMobile }) => {
    const editor = new EditorPage(page, 'pt-BR');
    await editor.open();
    await editor.compile('1-0');

    let respond = () => {};
    const held = new Promise<void>((resolve) => (respond = resolve));
    await page.route(DOWNLOAD_ENDPOINT, async (route) => {
      await held;
      await route.fulfill({ status: 500, json: {} });
    });
    await editor.main.getByRole('button', { name: MESSAGES['pt-BR'].download }).click();
    await navigationLink(navigationBar(page, 'pt-BR', isMobile), 'about', 'pt-BR').click();
    await expect(editor.instructions).toBeHidden();
    await switchLanguage(page, 'pt-BR', 'en-US', isMobile);
    respond();

    await expect(
      page.getByRole('alert').filter({ hasText: MESSAGES['en-US'].failure })
    ).toBeVisible();
  }
);
