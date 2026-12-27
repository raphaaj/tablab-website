/** @jest-environment node */
import enUs from '@/i18n/translations/en-US.json';
import ptBr from '@/i18n/translations/pt-BR.json';
import PDFDocument from 'pdfkit';
import { POST } from './route';

// The real one needs the React Server environment, which only Next.js provides.
jest.mock('next-intl/server', () => ({
  getTranslations: async ({ locale }: { locale: 'pt-BR' | 'en-US' }) => {
    const { errors } = { 'pt-BR': ptBr, 'en-US': enUs }[locale];
    return (code: keyof typeof errors) => errors[code];
  },
}));

const failure = new Error('some internal detail');

// Everything else is covered by the end-to-end tests. No request can cause these on purpose.
describe('a failure while the PDF is being generated', () => {
  afterEach(() => jest.restoreAllMocks());

  function requestDownload(locale: string): Promise<Response> {
    return POST(
      new Request('http://localhost/api/tablature/download', {
        method: 'POST',
        headers: { 'Accept-Language': locale },
        body: JSON.stringify({ initialSpacing: 1, instructions: '1-0', numberOfStrings: 6 }),
      })
    );
  }

  it('is not simulated when nothing fails', async () => {
    const response = await requestDownload('pt-BR');

    expect(response.status).toBe(200);
  });

  it.each([
    ['pt-BR', 'Erro inesperado'],
    ['en-US', 'Unexpected error'],
  ])('returns 500 instead of a file, explained in %s', async (locale, message) => {
    jest.spyOn(PDFDocument.prototype, 'switchToPage').mockImplementation(() => {
      throw failure;
    });
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});

    const response = await requestDownload(locale);

    expect(response.status).toBe(500);
    expect(response.headers.get('Content-Type')).toBe('application/json');
    expect(response.headers.get('Content-Disposition')).toBeNull();
    expect(response.headers.get('Content-Language')).toBe(locale);
    expect(await response.json()).toEqual({ code: 'INTERNAL_ERROR', message, details: [] });
    expect(log).toHaveBeenCalledWith(failure);
  });

  it('returns 500 instead of hanging when the file is cut short', async () => {
    jest.spyOn(PDFDocument.prototype, 'end').mockImplementation(function (
      this: typeof PDFDocument.prototype
    ) {
      this.destroy(failure);
    });
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});

    const response = await requestDownload('pt-BR');

    expect(response.status).toBe(500);
    expect(log).toHaveBeenCalledWith(failure);
  });
});
