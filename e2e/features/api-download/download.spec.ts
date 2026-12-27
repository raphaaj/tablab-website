import { APIResponse, expect, test } from '@playwright/test';
import { extractText } from 'unpdf';
import { expectStatus, testApiErrors } from '@e2e/support/api';

const PATH = '/api/tablature/download';

const VALID_REQUEST = {
  initialSpacing: 1,
  instructions: '1-0 2-3/5',
  numberOfStrings: 6,
};

const EMPTY_ROW = '-'.repeat(81);
const LABELLED_ROWS = [
  `1) ${'-0'.padEnd(81, '-')}`,
  `2) ${'---3/5'.padEnd(81, '-')}`,
  `3) ${EMPTY_ROW}`,
  `4) ${EMPTY_ROW}`,
  `5) ${EMPTY_ROW}`,
  `6) ${EMPTY_ROW}`,
];

/** The lines of text in each page of a PDF. Its bytes can't be compared, as they always differ. */
async function pdfPages(response: APIResponse): Promise<string[][]> {
  const { text } = await extractText(new Uint8Array(await response.body()));
  return text.map((page) => page.split('\n').map((line) => line.trim()));
}

async function pdfLines(response: APIResponse): Promise<string[]> {
  return (await pdfPages(response)).flat();
}

test('a valid request returns 200 with a PDF attachment', async ({ request }) => {
  const response = await request.post(PATH, { data: VALID_REQUEST });

  await expectStatus(response, 200);
  expect(response.headers()['content-type']).toBe('application/pdf');
  // The quotes around the file name are optional.
  expect(response.headers()['content-disposition']).toMatch(
    /^attachment; ?filename="?tablature\.pdf"?$/
  );
});

test('the PDF contains the title, the observations and the labelled rows', async ({ request }) => {
  const response = await request.post(PATH, {
    data: { ...VALID_REQUEST, title: 'Canção', observations: 'Afinação padrão' },
  });

  await expectStatus(response, 200);
  const lines = await pdfLines(response);
  expect(lines.slice(0, 8)).toEqual(['Canção', 'Afinação padrão', ...LABELLED_ROWS]);
});

test('the PDF starts with the rows when there is no title or observations', async ({ request }) => {
  const response = await request.post(PATH, { data: VALID_REQUEST });

  await expectStatus(response, 200);
  expect((await pdfLines(response)).slice(0, 6)).toEqual(LABELLED_ROWS);
});

test('the PDF labels every row of a 12-string tablature', async ({ request }) => {
  const response = await request.post(PATH, { data: { ...VALID_REQUEST, numberOfStrings: 12 } });

  await expectStatus(response, 200);
  const labels = (await pdfLines(response)).flatMap((line) => line.match(/^(\d+)\) -/)?.[1] ?? []);
  expect(labels).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']);
});

test('a long tablature continues on new pages without splitting a block', async ({ request }) => {
  const parts = Array.from({ length: 12 }, (_, index) => `Part ${index + 1}`);
  const instructions = parts.map((part) => `header(${part}) 1-0`).join(' break ');

  const response = await request.post(PATH, {
    data: { ...VALID_REQUEST, instructions, title: 'Long song' },
  });

  await expectStatus(response, 200);
  const pages = await pdfPages(response);
  expect(pages.length).toBeGreaterThan(1);

  // Every page has only whole blocks: a header followed by the row of each string.
  const partsPerPage = pages.map((lines) =>
    lines.flatMap((line) => line.match(/Part \d+/)?.[0] ?? [])
  );
  expect(partsPerPage.flat()).toEqual(parts);
  for (const [index, lines] of pages.entries()) {
    const labels = lines.flatMap((line) => line.match(/^(\d)\) -/)?.[1] ?? []).join('');
    expect(labels).toBe('123456'.repeat(partsPerPage[index].length));
  }
});

test('every page has a footer with the name of the app and the page number', async ({
  request,
}) => {
  const instructions = Array(12).fill('1-0').join(' break ');

  const response = await request.post(PATH, { data: { ...VALID_REQUEST, instructions } });

  await expectStatus(response, 200);
  const pages = await pdfPages(response);
  expect(pages.length).toBeGreaterThan(1);
  for (const [index, lines] of pages.entries()) {
    // The spaces depend on how the text is extracted.
    const footer = lines.at(-1)?.replaceAll(' ', '');
    expect(footer).toBe(`Tablab${index + 1}/${pages.length}`);
  }
});

for (const locale of ['pt-BR', 'en-US'] as const) {
  test(`the response states the requested language, ${locale}`, async ({ request }) => {
    const response = await request.post(PATH, {
      data: VALID_REQUEST,
      headers: { 'Accept-Language': locale },
    });

    await expectStatus(response, 200);
    expect(response.headers()['content-language']).toBe(locale);
  });
}

testApiErrors({ path: PATH, validRequest: VALID_REQUEST });

test('rowsLength is an unknown field and returns 400', async ({ request }) => {
  const response = await request.post(PATH, { data: { ...VALID_REQUEST, rowsLength: 30 } });

  await expectStatus(response, 400);
  expect(await response.json()).toMatchObject({
    code: 'VALIDATION_ERROR',
    details: [{ field: 'rowsLength', reason: 'unrecognized_keys' }],
  });
});
