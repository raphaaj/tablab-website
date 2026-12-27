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

  it.each([
    // Exact languages
    ['en-US', 'en-US'],
    ['pt-BR', 'pt-BR'],
    ['EN-us', 'en-US'],
    // Languages that are only close to a supported one
    ['en', 'en-US'],
    ['en-GB', 'en-US'],
    ['pt', 'pt-BR'],
    ['pt-PT', 'pt-BR'],
    // The highest quality value wins, whatever the order
    ['pt-BR;q=0.5,en-US', 'en-US'],
    ['en-US;q=0.5,pt-BR', 'pt-BR'],
    ['pt-BR; q=0.8, en-US; q=0.9', 'en-US'],
    ['en-GB,pt-BR;q=0.9', 'en-US'],
    ['pt-PT,en-US;q=0.9', 'pt-BR'],
    // The first one wins between equals
    ['en-US,pt-BR', 'en-US'],
    // Unsupported and refused languages are skipped
    ['de-DE,en-US;q=0.9,pt-BR;q=0.8', 'en-US'],
    ['pt-BR;q=0,en-US;q=0.1', 'en-US'],
    // "Any language" means any that the header doesn't name
    ['*,en-US;q=0.5', 'pt-BR'],
    ['pt;q=0,*', 'en-US'],
  ])('with "%s" selects %s', (acceptLanguage, expectedLanguage) => {
    expect(selectRequestLanguage(acceptLanguage)).toBe(expectedLanguage);
  });
});
