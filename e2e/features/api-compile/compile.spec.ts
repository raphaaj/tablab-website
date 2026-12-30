import { expect, test } from '@playwright/test';
import { expectStatus, testApiErrors } from '@e2e/support/api';

const PATH = '/api/tablature';
const HEADER_AND_FOOTER_ROWS = 2;

const VALID_REQUEST = {
  initialSpacing: 1,
  instructions: '1-0 2-3/5',
  numberOfStrings: 6,
  rowsLength: 30,
};

const TABLATURE = [
  [
    '                              ',
    '-0----------------------------',
    '---3/5------------------------',
    '------------------------------',
    '------------------------------',
    '------------------------------',
    '------------------------------',
    '                              ',
  ],
];

test.describe('a valid request returns 201 with the compiled tablature', () => {
  const optionalFields = {
    'without title and observations': {},
    'with a title': { title: 'Canção' },
    'with observations': { observations: 'Afinação padrão' },
    'with a title and observations': { title: 'Canção', observations: 'Afinação padrão' },
    'with null title and observations': { title: null, observations: null },
  };

  for (const [description, fields] of Object.entries(optionalFields)) {
    test(description, async ({ request }) => {
      const response = await request.post(PATH, { data: { ...VALID_REQUEST, ...fields } });

      await expectStatus(response, 201);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(await response.json()).toEqual({
        ...VALID_REQUEST,
        title: null,
        observations: null,
        ...fields,
        tablature: TABLATURE,
      });
    });
  }

  test('trimming the instructions', async ({ request }) => {
    const response = await request.post(PATH, {
      data: { ...VALID_REQUEST, instructions: '  1-0 2-3/5\n' },
    });

    await expectStatus(response, 201);
    expect(await response.json()).toMatchObject({
      instructions: '1-0 2-3/5',
      tablature: TABLATURE,
    });
  });

  test('following the options, in several blocks', async ({ request }) => {
    const response = await request.post(PATH, {
      data: {
        initialSpacing: 3,
        instructions: 'header(A) 1-0 2-1 footer(B) break 1-2',
        numberOfStrings: 2,
        rowsLength: 20,
      },
    });

    await expectStatus(response, 201);
    expect((await response.json()).tablature).toEqual([
      [
        '   | A         |    ',
        '---|---0-------|----',
        '---|-------1---|----',
        '   |         B |    ',
      ],
      [
        '                    ',
        '---2----------------',
        '--------------------',
        '                    ',
      ],
    ]);
  });

  test('stating the language of the request', async ({ request }) => {
    for (const locale of ['pt-BR', 'en-US']) {
      const response = await request.post(PATH, {
        data: VALID_REQUEST,
        headers: { 'Accept-Language': locale },
      });

      await expectStatus(response, 201);
      expect(response.headers()['content-language']).toBe(locale);
    }
  });

  const limits = {
    'the smallest options': { numberOfStrings: 1, rowsLength: 15 },
    'the largest options': { numberOfStrings: 12, rowsLength: 500 },
  };

  for (const [description, options] of Object.entries(limits)) {
    test(`accepting ${description}`, async ({ request }) => {
      const response = await request.post(PATH, {
        data: { ...VALID_REQUEST, ...options, instructions: '1-0' },
      });

      await expectStatus(response, 201);
      const { tablature } = await response.json();
      expect(tablature).toHaveLength(1);
      expect(tablature[0]).toHaveLength(options.numberOfStrings + HEADER_AND_FOOTER_ROWS);
      for (const row of tablature[0]) expect(row).toHaveLength(options.rowsLength);
    });
  }
});

test.describe('any whitespace separates instructions', () => {
  const ROW_WITHOUT_NOTES = '-'.repeat(30);

  const cases: Record<string, { instructions: string; string4?: string; string5: string }> = {
    'a line break': { instructions: '5-7\n5-8', string5: '-7-8-' },
    'several line breaks': { instructions: '5-7\n5-8\n\n5-9\n5-10', string5: '-7-8-9-10-' },
    'a Windows line break': { instructions: '5-7\r\n5-8', string5: '-7-8-' },
    'a tab character': { instructions: '5-7\t5-8', string5: '-7-8-' },
    'a non-breaking space': { instructions: '5-7\u00a05-8', string5: '-7-8-' },
    'a line break after a repeat': { instructions: 'r(2){5-7}\n5-8', string5: '-7-7-8-' },
    'a line break inside a repeat': {
      instructions: 'r(2) { 5-7\n5-8 }',
      string5: '-7-8-7-8-',
    },
    'a line break before the child instructions': {
      instructions: 'r(2)\n{ 5-7 5-8 }',
      string5: '-7-8-7-8-',
    },
    'a line break inside a merge': {
      instructions: 'm { 4-5\n5-7 }',
      string4: '-5-',
      string5: '-7-',
    },
    'a line break before a spacing': {
      instructions: '5-7\ns(3) 5-8 5-9',
      string5: '-7---8---9---',
    },
  };

  for (const [description, { instructions, string4 = '', string5 }] of Object.entries(cases)) {
    test(description, async ({ request }) => {
      const response = await request.post(PATH, { data: { ...VALID_REQUEST, instructions } });

      await expectStatus(response, 201);
      const { tablature } = await response.json();
      expect(tablature).toHaveLength(1);
      expect(tablature[0].slice(1, -1)).toEqual([
        ROW_WITHOUT_NOTES,
        ROW_WITHOUT_NOTES,
        ROW_WITHOUT_NOTES,
        string4.padEnd(30, '-'),
        string5.padEnd(30, '-'),
        ROW_WITHOUT_NOTES,
      ]);
    });
  }

  test('except inside a header, where it is written as a space', async ({ request }) => {
    const response = await request.post(PATH, {
      data: { ...VALID_REQUEST, instructions: 'header(my\nsong\t1) 5-7' },
    });

    await expectStatus(response, 201);
    expect((await response.json()).tablature[0][0]).toBe(' | my song 1'.padEnd(30));
  });

  test('so an invalid instruction after a line break is reported', async ({ request }) => {
    const response = await request.post(PATH, {
      data: { ...VALID_REQUEST, instructions: '5-7\r\nhello' },
    });

    await expectStatus(response, 422);
    expect((await response.json()).details).toMatchObject([
      { instruction: 'hello', startIndex: 5, endIndex: 9 },
    ]);
  });
});

testApiErrors({
  path: PATH,
  validRequest: VALID_REQUEST,
  ownInvalidFields: {
    rowsLength: {
      missing: undefined,
      null: null,
      'a string': 'some text',
      'an array': [],
      'an object': {},
      'smaller than 15': 14,
      'greater than 500': 501,
      'a decimal number': 15.67,
    },
  },
});
