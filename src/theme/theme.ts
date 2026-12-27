'use client';

import { defaultLocale, SupportedLocale } from '@/i18n/locales';
import { COLOR_PRIMARY_MAIN, COLOR_SECONDARY_MAIN } from '@/theme/colors';
import { enUS, Localization, ptBR } from '@mui/material/locale';
import { createTheme as createMuiTheme, responsiveFontSizes, Theme } from '@mui/material/styles';

const LOCALE_TO_LOCALIZATION_RECORD: Record<SupportedLocale, Localization> = {
  'pt-BR': ptBR,
  'en-US': enUS,
};

const FONT_FAMILY_DEFAULT = ['var(--font-montserrat)', 'sans-serif'].join(',');
const FONT_FAMILY_MONOSPACE = ['var(--font-source-code-pro)', 'monospace'].join(',');
const FONT_FAMILY_BRAND = ['var(--font-gloria-hallelujah)', 'cursive'].join(',');

const palette = {
  primary: {
    main: COLOR_PRIMARY_MAIN,
  },
  secondary: {
    main: COLOR_SECONDARY_MAIN,
  },
};

const typography = {
  fontFamily: FONT_FAMILY_DEFAULT,
};

const fontFamilies = {
  default: FONT_FAMILY_DEFAULT,
  monospace: FONT_FAMILY_MONOSPACE,
  brand: FONT_FAMILY_BRAND,
};

function createTheme(locale: string): Theme {
  const localization =
    locale in LOCALE_TO_LOCALIZATION_RECORD
      ? LOCALE_TO_LOCALIZATION_RECORD[locale as SupportedLocale]
      : LOCALE_TO_LOCALIZATION_RECORD[defaultLocale];

  let theme = createMuiTheme({ palette, typography, fontFamilies }, localization);
  theme = responsiveFontSizes(theme);

  return theme;
}

export { createTheme };
