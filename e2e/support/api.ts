import { APIRequestContext, APIResponse, expect, test } from '@playwright/test';
import { Locale } from './pages';

type Fields = Record<string, unknown>;

/** Methods that neither endpoint accepts. */
const WRONG_METHODS = ['GET', 'PUT', 'PATCH', 'DELETE'];

const MAX_BODY_SIZE = 1024 * 1024;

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

/** Why an instruction is invalid in a 6-string tablature. */
const INSTRUCTION_MESSAGES = {
  string: {
    'pt-BR': 'O valor indicado para a corda deve estar entre 1 e 6',
    'en-US': 'String value must be between 1 and 6',
  },
  repeat: {
    'pt-BR': 'Falha ao escrever as instruções alvo para repetição na tablatura',
    'en-US': 'Failed to write the given target instructions to the tab',
  },
} satisfies Record<string, Record<Locale, string>>;

const OTHER_LOCALE: Record<Locale, Locale> = { 'pt-BR': 'en-US', 'en-US': 'pt-BR' };

/** The message of each error that a request can cause, by its code. */
const ERROR_MESSAGES = {
  VALIDATION_ERROR: {
    'pt-BR': 'Erros de validação identificados',
    'en-US': 'Validation errors identified',
  },
  INVALID_JSON: {
    'pt-BR': 'O corpo da requisição não é um JSON válido',
    'en-US': 'The request body is not valid JSON',
  },
  REQUEST_TOO_LARGE: {
    'pt-BR': 'O corpo da requisição é maior que 1 MB',
    'en-US': 'The request body is larger than 1 MB',
  },
  COMPILATION_ERROR: {
    'pt-BR': 'Erro ao compilar a tablatura',
    'en-US': 'Error compiling the tablature',
  },
} satisfies Record<string, Record<Locale, string>>;

/** Registers the tests for the errors that both endpoints share. */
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

  /** Sends a valid request, made larger by spaces that don't change its meaning. */
  const postWithSize = (request: APIRequestContext, size: number, acceptLanguage = 'pt-BR') =>
    request.post(path, {
      data: Buffer.from(JSON.stringify(validRequest).padEnd(size)),
      headers: { 'Accept-Language': acceptLanguage, 'Content-Type': 'application/json' },
    });

  test.describe(`errors of ${path}`, () => {
    test.describe('a wrong HTTP method returns 405 without a body', () => {
      for (const method of WRONG_METHODS) {
        test(method, async ({ request }) => {
          const response = await request.fetch(path, { method });

          await expectStatus(response, 405);
          expect(await response.text()).toBe('');
        });
      }
    });

    test('a request without a body returns 400', async ({ request }) => {
      await expectError(await request.post(path), 400, 'INVALID_JSON');
    });

    test('a body larger than 1 MB returns 413', async ({ request }) => {
      expect((await postWithSize(request, MAX_BODY_SIZE)).ok()).toBe(true);

      await expectError(await postWithSize(request, MAX_BODY_SIZE + 1), 413, 'REQUEST_TOO_LARGE');
    });

    const invalidFields = { ...COMMON_INVALID_FIELDS, ...options.ownInvalidFields };
    for (const [field, values] of Object.entries(invalidFields)) {
      test(`an invalid ${field} returns 400`, async ({ request }) => {
        for (const [description, value] of Object.entries(values)) {
          await test.step(description, async () => {
            const response = await post(request, { [field]: value });

            // Soft, so that every value is checked even after one fails.
            if (response.status() !== 400) {
              const body = await response.text();
              expect.soft(response.status(), `${description}: ${body}`).toBe(400);
              return;
            }

            const { code, details } = await response.json();
            expect.soft(code, description).toBe('VALIDATION_ERROR');
            // A value can have several problems, all of the same field.
            const fields = new Set(details.map((detail: { field: string }) => detail.field));
            expect.soft([...fields], description).toEqual([field]);
          });
        }
      });
    }

    test.describe('the error format', () => {
      for (const locale of ['pt-BR', 'en-US'] as const) {
        test(`invalid fields are all listed, in ${locale}`, async ({ request }) => {
          const fields = {
            instructions: undefined,
            numberOfStrings: 13,
            title: 1,
            firstUnknownField: 'some value',
            secondUnknownField: 'some value',
          };

          const response = await post(request, fields, locale);

          await expectStatus(response, 400);
          expect(response.headers()['content-language']).toBe(locale);
          const { details, ...error } = await response.json();
          expect(error).toEqual({
            code: 'VALIDATION_ERROR',
            message: ERROR_MESSAGES.VALIDATION_ERROR[locale],
          });
          expect(details).toHaveLength(5);
          expect(details).toEqual(
            expect.arrayContaining([
              { field: 'instructions', reason: 'invalid_type' },
              { field: 'numberOfStrings', reason: 'too_big' },
              { field: 'title', reason: 'invalid_type' },
              { field: 'firstUnknownField', reason: 'unrecognized_keys' },
              { field: 'secondUnknownField', reason: 'unrecognized_keys' },
            ])
          );
        });

        test(`malformed JSON has no details, in ${locale}`, async ({ request }) => {
          const response = await request.post(path, {
            headers: { 'Content-Type': 'application/json', 'Accept-Language': locale },
            // Cut short. A buffer, because Playwright would turn an invalid string into valid JSON.
            data: Buffer.from(JSON.stringify(validRequest).slice(0, -1)),
          });

          await expectStatus(response, 400);
          expect(response.headers()['content-language']).toBe(locale);
          expect(await response.json()).toEqual({
            code: 'INVALID_JSON',
            message: ERROR_MESSAGES.INVALID_JSON[locale],
            details: [],
          });
        });

        test(`a body that is too large has no details, in ${locale}`, async ({ request }) => {
          // Vercel itself refuses more than 4.5 MB, with a response of its own.
          const response = await postWithSize(request, 2 * MAX_BODY_SIZE, locale);

          await expectStatus(response, 413);
          expect(response.headers()['content-language']).toBe(locale);
          expect(await response.json()).toEqual({
            code: 'REQUEST_TOO_LARGE',
            message: ERROR_MESSAGES.REQUEST_TOO_LARGE[locale],
            details: [],
          });
        });

        test(`invalid instructions list their child instructions, in ${locale}`, async ({
          request,
        }) => {
          const instructions = '9-1 repeat(3){1-0 9-2}';
          const repeatMessage = INSTRUCTION_MESSAGES.repeat[locale];
          const stringMessage = INSTRUCTION_MESSAGES.string[locale];

          // The other language comes first, so that following the order isn't enough.
          const response = await post(
            request,
            { instructions },
            `${OTHER_LOCALE[locale]};q=0.5,${locale}`
          );

          await expectStatus(response, 422);
          expect(response.headers()['content-language']).toBe(locale);
          expect(await response.json()).toEqual({
            code: 'COMPILATION_ERROR',
            message: ERROR_MESSAGES.COMPILATION_ERROR[locale],
            details: [
              {
                instruction: '9-1',
                startIndex: 0,
                endIndex: 2,
                reason: 'BASIC_INSTRUCTION_WITH_NON_WRITABLE_NOTE',
                message: stringMessage,
                children: [],
              },
              {
                instruction: 'repeat(3){1-0 9-2}',
                startIndex: 4,
                endIndex: 21,
                reason: 'REPEAT_INSTRUCTION_WITH_INVALID_TARGETS',
                message: repeatMessage,
                children: [
                  {
                    instruction: '9-2',
                    startIndex: 18,
                    endIndex: 20,
                    reason: 'BASIC_INSTRUCTION_WITH_NON_WRITABLE_NOTE',
                    message: stringMessage,
                    children: [],
                  },
                ],
              },
            ],
          });
        });
      }

      test('a body that is not an object is a problem of no field', async ({ request }) => {
        const response = await request.post(path, { data: [] });

        await expectStatus(response, 400);
        expect(await response.json()).toMatchObject({
          code: 'VALIDATION_ERROR',
          details: [{ field: null, reason: 'invalid_type' }],
        });
      });

      test('an unsupported language falls back to Portuguese', async ({ request }) => {
        const response = await post(request, { title: 1 }, 'de-DE');

        await expectStatus(response, 400);
        expect(response.headers()['content-language']).toBe('pt-BR');
        expect((await response.json()).message).toBe(ERROR_MESSAGES.VALIDATION_ERROR['pt-BR']);
      });
    });
  });
}

/** Expects an error response with a status and a code. */
async function expectError(
  response: APIResponse,
  status: number,
  code: keyof typeof ERROR_MESSAGES
): Promise<void> {
  await expectStatus(response, status);
  expect(await response.json()).toMatchObject({ code });
}

/** Expects a status, showing the body when it differs. */
export async function expectStatus(response: APIResponse, status: number): Promise<void> {
  const body = response.status() === status ? '' : await response.text();
  expect(response.status(), body).toBe(status);
}
