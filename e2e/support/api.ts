import { APIRequestContext, APIResponse } from '@playwright/test';
import { Locale } from './pages';
import { expect, test } from './test';

type Fields = Record<string, unknown>;

/** Methods that neither endpoint accepts. */
const WRONG_METHODS = ['GET', 'PUT', 'PATCH', 'DELETE'];

/** Invalid values of the fields that both endpoints have. `undefined` leaves the field out. */
const COMMON_INVALID_FIELDS: Record<string, Record<string, unknown>> = {
  initialSpacing: {
    missing: undefined,
    null: null,
    'a string': 'some text',
    'an array': [],
    'an object': {},
    'smaller than 1': 0,
    'a decimal number': 1.23,
  },
  instructions: {
    missing: undefined,
    null: null,
    'an array': [],
    'an object': {},
    'a number': 1,
    empty: '',
    'only spaces': ' ',
  },
  numberOfStrings: {
    missing: undefined,
    null: null,
    'a string': 'some text',
    'an array': [],
    'an object': {},
    'smaller than 1': 0,
    'greater than 12': 13,
    'a decimal number': 1.23,
  },
  observations: { 'an array': [], 'an object': {}, 'a number': 1 },
  title: { 'an array': [], 'an object': {}, 'a number': 1 },
};

/** Instructions for a 6-string tablature, with the messages that explain why they are invalid. */
const INVALID_INSTRUCTIONS = [
  {
    name: 'a basic instruction',
    instructions: '1-0 9-1',
    messages: {
      'pt-BR': ['O valor indicado para a corda deve estar entre 1 e 6'],
      'en-US': ['String value must be between 1 and 6'],
    },
  },
  {
    name: 'a child instruction',
    instructions: '1-0 repeat(3){1-0 9-1}',
    messages: {
      'pt-BR': [
        'Falha ao escrever as instruções alvo para repetição na tablatura',
        'O valor indicado para a corda deve estar entre 1 e 6',
      ],
      'en-US': [
        'Failed to write the given target instructions to the tab',
        'String value must be between 1 and 6',
      ],
    },
  },
] satisfies { name: string; instructions: string; messages: Record<Locale, string[]> }[];

const OTHER_LOCALE: Record<Locale, Locale> = { 'pt-BR': 'en-US', 'en-US': 'pt-BR' };

/**
 * Registers the tests for the errors that both endpoints share. The error format differs between
 * versions, so they check only the status and, for the language, whether a message appears
 * anywhere in the body.
 */
export function testApiErrors(options: {
  path: string;
  /** A request with every required field. */
  validRequest: Fields;
  /** Invalid values of the fields that only this endpoint has. */
  ownInvalidFields?: Record<string, Record<string, unknown>>;
}): void {
  const { path, validRequest } = options;

  const post = (request: APIRequestContext, fields: Fields, acceptLanguage?: string) =>
    request.post(path, {
      data: { ...validRequest, ...fields },
      headers: acceptLanguage ? { 'Accept-Language': acceptLanguage } : {},
    });

  test.describe(`errors of ${path}`, () => {
    test.describe('a wrong HTTP method returns 405', () => {
      for (const method of WRONG_METHODS) {
        test(method, async ({ request }) => {
          await expectStatus(await request.fetch(path, { method }), 405);
        });
      }
    });

    test('malformed JSON returns 400', async ({ request }) => {
      const response = await request.post(path, {
        headers: { 'Content-Type': 'application/json' },
        // Cut short. A buffer, because Playwright would turn an invalid string into valid JSON.
        data: Buffer.from(JSON.stringify(validRequest).slice(0, -1)),
      });

      await expectStatus(response, 400);
    });

    test('a request without a body returns 400', async ({ request }) => {
      await expectStatus(await request.post(path), 400);
    });

    const invalidFields = { ...COMMON_INVALID_FIELDS, ...options.ownInvalidFields };
    for (const [field, values] of Object.entries(invalidFields)) {
      test.describe(`an invalid ${field} returns 400`, () => {
        for (const [description, value] of Object.entries(values)) {
          test(description, async ({ request }) => {
            await expectStatus(await post(request, { [field]: value }), 400);
          });
        }
      });
    }

    test('an unknown field returns 400', async ({ request }) => {
      await expectStatus(await post(request, { unknownField: 'some value' }), 400);
    });

    for (const { name, instructions, messages } of INVALID_INSTRUCTIONS) {
      for (const locale of ['pt-BR', 'en-US'] as const) {
        test(`${name} that is invalid returns 422, explained in ${locale}`, async ({ request }) => {
          const other = OTHER_LOCALE[locale];

          // The other language comes first, so that following the order isn't enough.
          const response = await post(request, { instructions }, `${other};q=0.5,${locale}`);

          await expectStatus(response, 422);
          const body = await response.text();
          for (const message of messages[locale]) expect(body).toContain(message);
          for (const message of messages[other]) expect(body).not.toContain(message);
        });
      }
    }
  });
}

/** Expects a status, showing the body when it differs. */
export async function expectStatus(response: APIResponse, status: number): Promise<void> {
  const body = response.status() === status ? '' : await response.text();
  expect(response.status(), body).toBe(status);
}
