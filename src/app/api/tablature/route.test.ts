/** @jest-environment node */
import enUs from '@/i18n/translations/en-US.json';
import ptBr from '@/i18n/translations/pt-BR.json';
import { compileTablature } from '@/lib/tablature-compiler/tablature-compiler';
import { POST } from './route';

jest.mock('@/lib/tablature-compiler/tablature-compiler');

// The real one needs the React Server environment, which only Next.js provides.
jest.mock('next-intl/server', () => ({
  getTranslations: async ({ locale }: { locale: 'pt-BR' | 'en-US' }) => {
    const { errors } = { 'pt-BR': ptBr, 'en-US': enUs }[locale];
    return (code: keyof typeof errors) => errors[code];
  },
}));

// Requests that compile or that are rejected are covered by the end-to-end tests. This is the only
// response that no request can cause on purpose.
describe('an unexpected failure', () => {
  it.each([
    ['pt-BR', 'Erro inesperado'],
    ['en-US', 'Unexpected error'],
  ])('returns 500 without the cause, explained in %s', async (locale, message) => {
    const failure = new Error('some internal detail');
    jest.mocked(compileTablature).mockRejectedValue(failure);
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});

    const response = await POST(
      new Request('http://localhost/api/tablature', {
        method: 'POST',
        headers: { 'Accept-Language': locale },
        body: JSON.stringify({
          initialSpacing: 1,
          instructions: '1-0',
          numberOfStrings: 6,
          rowsLength: 30,
        }),
      })
    );

    expect(response.status).toBe(500);
    expect(response.headers.get('Content-Language')).toBe(locale);
    expect(await response.json()).toEqual({ code: 'INTERNAL_ERROR', message, details: [] });
    expect(log).toHaveBeenCalledWith(failure);
  });
});
