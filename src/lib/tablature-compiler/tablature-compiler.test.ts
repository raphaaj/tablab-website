import {
  compileTablature,
  FailedTablatureCompilationResult,
  isSuccessfulTablatureCompilationResult,
  SuccessfulTablatureCompilationResult,
  TablatureCompilationOptions,
} from './tablature-compiler';

const localizeEnUsMock = jest.fn();
const localizePtBrMock = jest.fn();
jest.mock('tablab-i18n', () => ({
  localize: {
    'en-US': (...args: unknown[]) => localizeEnUsMock(...args),
    'pt-BR': (...args: unknown[]) => localizePtBrMock(...args),
  },
}));

const MOCKED_DEFAULT_LOCALE = 'pt-BR';
jest.mock('@/i18n/locales', () => ({
  ...jest.requireActual('@/i18n/locales'),
  get defaultLocale() {
    return MOCKED_DEFAULT_LOCALE;
  },
}));

describe(compileTablature.name, () => {
  it('should return a successful compiled tablature on success', async () => {
    const instructions = '1-0';
    const options: TablatureCompilationOptions = {
      initialSpacing: 1,
      numberOfStrings: 6,
      rowsLength: 15,
      locale: null,
    };

    const result = await compileTablature(instructions, options);

    expect(result.tablatureCompiledSuccessfully).toBe(true);
    expect(
      (result as SuccessfulTablatureCompilationResult).compiledTablature.tablature
    ).toBeDefined();
    expect(
      (result as SuccessfulTablatureCompilationResult).compiledTablature.tablatureCompilationOptions
    ).toBe(options);
  });

  it.each([
    ['en-US', localizeEnUsMock],
    ['pt-BR', localizePtBrMock],
    ['zz-ZZ', localizePtBrMock],
    [null, localizePtBrMock],
  ])(
    'should return a failed tablature compilation result with localized messages on failure - %s',
    async (locale, expectedLocalizationMock) => {
      const instructions = '0-0 r(2) { t }';
      const options: TablatureCompilationOptions = {
        initialSpacing: 1,
        numberOfStrings: 6,
        rowsLength: 15,
        locale,
      };

      const result = await compileTablature(instructions, options);

      expect(result.tablatureCompiledSuccessfully).toBe(false);
      expect((result as FailedTablatureCompilationResult).compilationErrors).not.toHaveLength(0);
      expect(expectedLocalizationMock).toHaveBeenCalledTimes(1);
    }
  );
});

describe(isSuccessfulTablatureCompilationResult.name, () => {
  it('should return true if the given tablature compilation result is a successful one', () => {
    const result: SuccessfulTablatureCompilationResult = {
      tablatureCompiledSuccessfully: true,
      compiledTablature: {
        tablature: [],
        tablatureCompilationOptions: {
          initialSpacing: 1,
          numberOfStrings: 6,
          rowsLength: 15,
          locale: null,
        },
      },
    };

    expect(isSuccessfulTablatureCompilationResult(result)).toBe(true);
  });

  it('should return false if the given tablature compilation result is a failed one', () => {
    const result: FailedTablatureCompilationResult = {
      tablatureCompiledSuccessfully: false,
      compilationErrors: [],
    };

    expect(isSuccessfulTablatureCompilationResult(result)).toBe(false);
  });
});
