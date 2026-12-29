import '@mui/material/styles';

declare module '@mui/material/styles' {
  interface FontFamilies {
    brand: string;
    default: string;
    monospace: string;
  }

  interface Theme {
    fontFamilies: FontFamilies;
  }

  interface ThemeOptions {
    fontFamilies?: Partial<FontFamilies>;
  }
}
