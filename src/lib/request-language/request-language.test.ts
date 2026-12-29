import { selectRequestLanguage } from '@/lib/request-language/request-language';

describe(selectRequestLanguage.name, () => {
  it.each([
    ['no header', null],
    ['an empty header', ''],
    ['an unsupported language', 'de-DE'],
    ['any language', '*'],
    ['only refused languages', 'en-US;q=0'],
    ['an invalid quality value', 'en-US;q='],
  ])('falls back to Portuguese with %s', (_, acceptLanguage) => {
    expect(selectRequestLanguage(acceptLanguage)).toBe('pt-BR');
  });

  describe.each([
    {
      rule: 'an exact language',
      cases: [
        ['en-US', 'en-US'],
        ['pt-BR', 'pt-BR'],
        ['EN-us', 'en-US'],
      ],
    },
    {
      rule: 'a language that is only close to a supported one',
      cases: [
        ['en', 'en-US'],
        ['en-GB', 'en-US'],
        ['pt', 'pt-BR'],
        ['pt-PT', 'pt-BR'],
      ],
    },
    {
      rule: 'the highest quality value, whatever the order',
      cases: [
        ['pt-BR;q=0.5,en-US', 'en-US'],
        ['en-US;q=0.5,pt-BR', 'pt-BR'],
        ['pt-BR; q=0.8, en-US; q=0.9', 'en-US'],
        ['en-GB,pt-BR;q=0.9', 'en-US'],
        ['pt-PT,en-US;q=0.9', 'pt-BR'],
      ],
    },
    {
      rule: 'the first of equal preferences',
      cases: [['en-US,pt-BR', 'en-US']],
    },
    {
      rule: 'the next preference after an unsupported or refused language',
      cases: [
        ['de-DE,en-US;q=0.9,pt-BR;q=0.8', 'en-US'],
        ['pt-BR;q=0,en-US;q=0.1', 'en-US'],
      ],
    },
    {
      rule: 'a language that the header does not name, for "any language"',
      cases: [
        ['*,en-US;q=0.5', 'pt-BR'],
        ['pt;q=0,*', 'en-US'],
      ],
    },
  ])('selects $rule', ({ cases }) => {
    it.each(cases)('with "%s" selects %s', (acceptLanguage, expectedLanguage) => {
      expect(selectRequestLanguage(acceptLanguage)).toBe(expectedLanguage);
    });
  });
});
