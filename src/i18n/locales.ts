export const defaultLocale = 'pt-BR';
export const supportedLocales = ['pt-BR', 'en-US'] as const;

export type SupportedLocale = (typeof supportedLocales)[number];
