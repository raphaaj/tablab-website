import { APIResponse } from '@playwright/test';
import { extractText } from 'unpdf';
import { expectStatus, testApiErrors } from '../../support/api';
import { expect, test } from '../../support/test';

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

/** The lines of text in a PDF. Its bytes can't be compared, as they differ on every request. */
async function pdfLines(response: APIResponse): Promise<string[]> {
  const { text } = await extractText(new Uint8Array(await response.body()));
  return text.flatMap((page) => page.split('\n')).map((line) => line.trim());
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

testApiErrors({ path: PATH, validRequest: VALID_REQUEST });

test('rowsLength is an unknown field and returns 400', async ({ request }) => {
  const response = await request.post(PATH, { data: { ...VALID_REQUEST, rowsLength: 30 } });

  await expectStatus(response, 400);
});
