import { expectStatus, testApiErrors } from '../../support/api';
import { expect, test } from '../../support/test';

const PATH = '/api/tablature';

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
      // One row per string, plus the header and footer rows.
      expect(tablature[0]).toHaveLength(options.numberOfStrings + 2);
      for (const row of tablature[0]) expect(row).toHaveLength(options.rowsLength);
    });
  }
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
