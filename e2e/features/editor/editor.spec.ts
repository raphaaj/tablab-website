import { Locator } from '@playwright/test';
import { LOCALES, Locale, expectPageUrl } from '../../support/pages';
import { NEW_ONLY, expect, test } from '../../support/test';
import { navigationBar, navigationLink, switchLanguage } from '../../support/layout';
import { EditorPage } from '../../support/editor-page';

const COMPILE_ENDPOINT = '**/api/tablature';

// The headless browser rounds the width of each character up, which a normal browser doesn't do.
// Over a whole row it adds up to enough to make blocks look wider than they are.
test.use({ launchOptions: { args: ['--font-render-hinting=none'] } });

const MESSAGES = {
  'pt-BR': {
    guide: 'guia',
    required: 'Você precisa indicar as instruções para gerar a tablatura',
    invalidInstructions: 'Instruções inválidas identificadas',
    invalidString: 'O valor indicado para a corda deve estar entre 1 e 6',
    invalidRepeat: 'Falha ao escrever as instruções alvo para repetição na tablatura',
    unknownInstruction: 'Instrução do tipo método não identificada para a expressão "unknown"',
    failure: 'Falha ao criar tablatura',
    tryAgain: 'Por favor, tente novamente em alguns instantes.',
  },
  'en-US': {
    guide: 'guide',
    required: 'You need to provide the instructions to create the tablature',
    invalidInstructions: 'Invalid instructions identified',
    invalidString: 'String value must be between 1 and 6',
    invalidRepeat: 'Failed to write the given target instructions to the tab',
    unknownInstruction: 'No method instruction identified for alias "unknown"',
    failure: 'Failed to create tablature',
    tryAgain: 'Please, try again in a few seconds.',
  },
} satisfies Record<Locale, Record<string, string>>;

function range(first: number, last: number): string[] {
  return Array.from({ length: last - first + 1 }, (_, index) => String(first + index));
}

/** Expects texts to appear one after the other, whatever is between them. */
async function expectInOrder(locator: Locator, texts: string[]) {
  const escaped = texts.map((text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  await expect(locator).toHaveText(new RegExp(escaped.join('.*'), 's'));
}

/** Expects every row to be on a single line and visible without scrolling sideways. */
async function expectBlocksToFit(editor: EditorPage) {
  const problems = await editor.blocks.evaluateAll((blocks) =>
    blocks.flatMap((block, index) => {
      const found: string[] = [];

      for (let element: Element | null = block; element; element = element.parentElement) {
        // One pixel of tolerance, because these sizes are rounded.
        if (element.scrollWidth > element.clientWidth + 1) {
          found.push(`block ${index + 1} scrolls sideways in <${element.tagName}>`);
        }
      }

      for (const row of Array.from(block.querySelectorAll('tr'))) {
        const lines = new Set<number>();
        const texts = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);

        while (texts.nextNode()) {
          const text = document.createRange();
          text.selectNodeContents(texts.currentNode);
          for (const { left, right, bottom } of Array.from(text.getClientRects())) {
            lines.add(Math.round(bottom));
            if (left < -1 || right > document.documentElement.clientWidth + 1) {
              found.push(`block ${index + 1} has a row outside the screen`);
            }
          }
        }

        if (lines.size !== 1) found.push(`block ${index + 1} has a row on ${lines.size} lines`);
      }

      return found;
    })
  );

  expect(problems).toEqual([]);
}

for (const locale of LOCALES) {
  const messages = MESSAGES[locale];

  test.describe(`in ${locale}`, () => {
    test('compiles instructions into labelled blocks that fit the screen', async ({ page }) => {
      const editor = new EditorPage(page, locale);
      await editor.open();

      await editor.compile('header(Intro) 1-0 6-3 footer(End)');

      const rows = await editor.rowsOfBlock(1);
      expect(rows).toHaveLength(8);
      expect(rows[0]).toMatch(/^ +\| Intro/);
      expect(rows[1]).toMatch(/^1\) ---\|---0-------\|-*$/);
      expect(rows[2]).toMatch(/^2\) ---\|-----------\|-*$/);
      expect(rows[3]).toMatch(/^3\) ---\|-----------\|-*$/);
      expect(rows[4]).toMatch(/^4\) ---\|-----------\|-*$/);
      expect(rows[5]).toMatch(/^5\) ---\|-----------\|-*$/);
      expect(rows[6]).toMatch(/^6\) ---\|-------3---\|-*$/);
      expect(rows[7]).toMatch(/^ +\| +End \|/);
      await expect(editor.blocks).toHaveCount(1);

      await editor.compile('repeat(40) { 1-0 6-3 }');

      await expect(editor.block(2)).toBeVisible();
      expect((await editor.rowsOfBlock(2))[6]).toMatch(/^6\) [-3]*3[-3]*$/);
      await expectBlocksToFit(editor);
    });

    test('applies the advanced options, even after hiding them', async ({ page }) => {
      const editor = new EditorPage(page, locale);
      await editor.open();

      await editor.showOptions();
      await editor.title.fill('Song of the Test');
      await editor.observations.fill('Played slowly');
      await editor.select(editor.numberOfStrings, 12);
      await editor.select(editor.initialSpacing, 1);
      await editor.hideOptions();
      await editor.compile('1-0 12-3');

      const rows = await editor.rowsOfBlock(1);
      expect(rows).toHaveLength(14);
      expect(rows[1]).toMatch(/^ 1\) -0--+$/);
      expect(rows[12]).toMatch(/^12\) ---3-+$/);
      for (const text of ['Song of the Test', 'Played slowly']) {
        await expect(editor.main.getByText(text, { exact: true })).toBeVisible();
      }
    });

    test('requires instructions', async ({ page }) => {
      const editor = new EditorPage(page, locale);
      await editor.open();

      for (const instructions of ['', '   ']) {
        await editor.compile(instructions);

        await expect(editor.main.getByText(messages.required)).toBeVisible();
        await expect(editor.instructions).toHaveAccessibleDescription(messages.required);
        await expect(editor.blocks).toHaveCount(0);

        // The message goes away once there is something to compile.
        await editor.compile('1-0');
        await editor.rowsOfBlock(1);
        await expect(editor.main.getByText(messages.required)).toBeHidden();
      }
    });

    test('lists invalid instructions, with child instructions under their parent', async ({
      page,
    }) => {
      const editor = new EditorPage(page, locale);
      await editor.open();

      const grandparent = 'repeat(2) { 1-0 8-3 repeat(3) { 7-5 } }';
      await editor.compile(`1-0 9-1 ${grandparent} unknown(2)`);

      await expect(editor.instructions).toHaveAccessibleDescription(messages.invalidInstructions);
      await expect(editor.blocks).toHaveCount(0);

      const alert = editor.main.getByRole('alert');
      const children = ['8-3', messages.invalidString, 'repeat(3) { 7-5 }', messages.invalidRepeat];
      const grandchildren = ['7-5', messages.invalidString];
      await expectInOrder(alert, [
        messages.invalidInstructions,
        ...['9-1', messages.invalidString],
        ...[grandparent, messages.invalidRepeat, ...children, ...grandchildren],
        ...['unknown(2)', messages.unknownInstruction],
      ]);

      // Each list inside another holds only the children of one instruction.
      const childLists = alert.getByRole('list').getByRole('list');
      const grandchildLists = childLists.getByRole('list');
      await expect(childLists).toHaveCount(2);
      await expect(grandchildLists).toHaveCount(1);
      await expectInOrder(childLists.first(), [...children, ...grandchildren]);
      await expect(childLists.first()).not.toContainText(/9-1|unknown/);
      await expectInOrder(grandchildLists, grandchildren);
      await expect(grandchildLists).not.toContainText(/8-3|unknown/);
    });

    test('shows the general error message when the server fails', async ({ page }) => {
      const editor = new EditorPage(page, locale);
      await editor.open();
      const alert = editor.main.getByRole('alert');

      await page.route(COMPILE_ENDPOINT, (route) => route.fulfill({ status: 500, json: {} }));
      await editor.compile('1-0');
      await expectInOrder(alert, [messages.failure, messages.tryAgain]);
      await expect(editor.blocks).toHaveCount(0);

      // Trying again works, and clears the message.
      await page.unroute(COMPILE_ENDPOINT);
      await editor.compile('1-0');
      await editor.rowsOfBlock(1);
      await expect(alert).toHaveCount(0);

      await page.route(COMPILE_ENDPOINT, (route) => route.abort());
      await editor.compile('1-0');
      await expectInOrder(alert, [messages.failure, messages.tryAgain]);
    });

    test('opens the guide in a new tab, keeping what was written', async ({ page, context }) => {
      const editor = new EditorPage(page, locale);
      await editor.open();
      await editor.instructions.fill('1-0');

      const newTab = context.waitForEvent('page');
      await editor.main.getByRole('link', { name: messages.guide, exact: true }).click();

      await expectPageUrl(await newTab, 'about', locale);
      await expectPageUrl(page, 'editor', locale);
      await expect(editor.instructions).toHaveValue('1-0');
    });
  });
}

// What follows doesn't depend on the language.

test('shows and hides the advanced options, keeping their values', async ({ page }) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();
  const fields = [editor.title, editor.observations, editor.numberOfStrings, editor.initialSpacing];

  for (const field of fields) await expect(field).toBeHidden();

  await editor.showOptions();
  for (const field of fields) await expect(field).toBeVisible();
  await editor.title.fill('Kept');

  await editor.hideOptions();
  for (const field of fields) await expect(field).toBeHidden();

  await editor.showOptions();
  await expect(editor.title).toHaveValue('Kept');
});

test('offers 4 to 12 strings and an initial spacing of 1 to 15', async ({ page }) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();
  await editor.showOptions();

  for (const { field, initial, options } of [
    { field: editor.numberOfStrings, initial: '6', options: range(4, 12) },
    { field: editor.initialSpacing, initial: '3', options: range(1, 15) },
  ]) {
    await expect(field).toHaveText(initial);
    await field.click();
    await expect(page.getByRole('option')).toHaveText(options);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('option')).toHaveCount(0);
  }
});

test('shows a placeholder while compiling', async ({ page }) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();

  let respond = () => {};
  const held = new Promise<void>((resolve) => (respond = resolve));
  await page.route(COMPILE_ENDPOINT, async (route) => {
    await held;
    await route.continue();
  });
  await editor.compile('1-0');

  await expect(editor.block(1)).toBeVisible();
  await expect(editor.block(1).getByRole('row')).toHaveCount(8);
  await expect(editor.block(1)).toHaveText('');
  await expect(editor.main.getByRole('progressbar')).toBeVisible();
  await expect(editor.compileButton).toBeHidden();

  respond();

  expect((await editor.rowsOfBlock(1))[1]).toMatch(/^1\) ---0-+$/);
  await expect(editor.blocks).toHaveCount(1);
  await expect(editor.main.getByRole('progressbar')).toBeHidden();
  await expect(editor.compileButton).toBeVisible();
});

test('writes longer rows on wider screens', async ({ page }) => {
  const editor = new EditorPage(page, 'pt-BR');
  const rowLengths: number[] = [];

  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await editor.open();
    await editor.compile('repeat(40) { 1-0 6-3 }');
    rowLengths.push((await editor.rowsOfBlock(1))[1].length);
    await expectBlocksToFit(editor);
  }

  const [narrow, medium, wide] = rowLengths;
  expect(medium).toBeGreaterThan(narrow);
  expect(wide).toBeGreaterThan(medium);
});

test('keeps the form and the tablature when switching language', async ({ page, isMobile }) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();
  await editor.showOptions();
  await editor.title.fill('Song of the Test');
  await editor.select(editor.numberOfStrings, 7);
  await editor.compile('1-0 7-3');
  await editor.rowsOfBlock(1);

  await switchLanguage(page, 'pt-BR', 'en-US', isMobile);

  const translated = new EditorPage(page, 'en-US');
  await expect(translated.instructions).toHaveValue('1-0 7-3');
  await expect(translated.title).toHaveValue('Song of the Test');
  await expect(translated.numberOfStrings).toHaveText('7');
  expect(await translated.rowsOfBlock(1)).toHaveLength(9);

  // Going to another page is what discards them.
  const bar = navigationBar(page, 'en-US', isMobile);
  await navigationLink(bar, 'home', 'en-US').click();
  await expectPageUrl(page, 'home', 'en-US');
  await navigationLink(bar, 'editor', 'en-US').click();
  await expect(translated.instructions).toHaveValue('');
  await expect(translated.blocks).toHaveCount(0);
});

test('finishes compiling after switching language', async ({ page, isMobile }) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();

  let respond = () => {};
  const held = new Promise<void>((resolve) => (respond = resolve));
  await page.route(COMPILE_ENDPOINT, async (route) => {
    await held;
    // The page may have given up on the request and sent another one.
    await route.continue().catch(() => {});
  });
  await editor.compile('1-0');
  await expect(editor.main.getByRole('progressbar')).toBeVisible();

  await switchLanguage(page, 'pt-BR', 'en-US', isMobile);
  respond();

  const translated = new EditorPage(page, 'en-US');
  expect((await translated.rowsOfBlock(1))[1]).toMatch(/^1\) ---0-+$/);
  await expect(translated.compileButton).toBeVisible();
});

// The old version keeps the reasons in the language they were requested in.
test(
  'explains invalid instructions in the language switched to',
  { tag: NEW_ONLY },
  async ({ page, isMobile }) => {
    const editor = new EditorPage(page, 'pt-BR');
    await editor.open();
    await editor.compile('9-1 repeat(2) { 8-3 }');
    const alert = editor.main.getByRole('alert');
    await expect(alert).toContainText(MESSAGES['pt-BR'].invalidRepeat);
    // What is being written since doesn't change the list.
    await editor.instructions.fill('1-0');

    let respond = () => {};
    const held = new Promise<void>((resolve) => (respond = resolve));
    await page.route(COMPILE_ENDPOINT, async (route) => {
      await held;
      await route.continue();
    });
    await switchLanguage(page, 'pt-BR', 'en-US', isMobile);

    // The list stays, in the previous language, until the translated one arrives.
    await expectInOrder(alert, [MESSAGES['en-US'].invalidInstructions, '9-1']);
    await expect(new EditorPage(page, 'en-US').compileButton).toBeVisible();
    respond();

    const { invalidRepeat, invalidString } = MESSAGES['en-US'];
    await expectInOrder(alert, [
      ...['9-1', invalidString],
      ...['repeat(2) { 8-3 }', invalidRepeat, '8-3', invalidString],
    ]);
    await expect(editor.main.getByRole('textbox').first()).toHaveValue('1-0');
  }
);

test(
  'keeps the list of invalid instructions when it cannot be translated',
  { tag: NEW_ONLY },
  async ({ page, isMobile }) => {
    const editor = new EditorPage(page, 'pt-BR');
    await editor.open();
    await editor.compile('9-1');
    const alert = editor.main.getByRole('alert');
    await expect(alert).toContainText(MESSAGES['pt-BR'].invalidString);

    await page.route(COMPILE_ENDPOINT, (route) => route.fulfill({ status: 500, json: {} }));
    const failure = page.waitForResponse(COMPILE_ENDPOINT);
    await switchLanguage(page, 'pt-BR', 'en-US', isMobile);
    await failure;

    await expectInOrder(alert, [MESSAGES['en-US'].invalidInstructions, '9-1']);
    await expect(alert).toHaveCount(1);
  }
);

// The old version ignores that the labels of 10 strings or more take one more character.
test('fits blocks of 12 strings on narrow screens', { tag: NEW_ONLY }, async ({ page }) => {
  const editor = new EditorPage(page, 'pt-BR');

  for (const width of [320, 340, 360]) {
    await page.setViewportSize({ width, height: 800 });
    await editor.open();
    await editor.showOptions();
    await editor.select(editor.numberOfStrings, 12);
    await editor.compile('repeat(40) { 1-0 12-3 }');

    expect(await editor.rowsOfBlock(1)).toHaveLength(14);
    await expectBlocksToFit(editor);
  }
});

test('ignores the response to an older request', { tag: NEW_ONLY }, async ({ page }) => {
  const editor = new EditorPage(page, 'pt-BR');
  await editor.open();
  await editor.showOptions();
  await editor.instructions.fill('1-0');

  const responses: ((fret: number) => Promise<void>)[] = [];
  await page.route(COMPILE_ENDPOINT, (route) => {
    responses.push(async (fret) => {
      const tablature = [['   ', `-${fret}-`, '   ']];
      // The page may have given up on the request already.
      await route.fulfill({ status: 201, json: { tablature } }).catch(() => {});
    });
  });

  // There is no button to press while compiling, so this submits the form as the browser would.
  const submit = () =>
    editor.title.evaluate((title) => (title as HTMLInputElement).form!.requestSubmit());
  await submit();
  await expect(editor.main.getByRole('progressbar')).toBeVisible();
  await submit();
  await expect.poll(() => responses.length).toBe(2);
  const [respondToFirst, respondToSecond] = responses;

  await respondToFirst(1);
  await expect(editor.main.getByRole('progressbar')).toBeVisible();
  await expect(editor.block(1)).toHaveText('');

  await respondToSecond(2);
  expect((await editor.rowsOfBlock(1))[1]).toBe('1) -2-');
});
