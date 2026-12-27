'use client';

import { createTheme } from '@/theme/theme';
import { ThemeProvider } from '@mui/material/styles';
import { ReactNode, useMemo } from 'react';

interface LocalizedThemeProviderProps {
  locale: string;
  children: ReactNode;
}

export default function LocalizedThemeProvider({ locale, children }: LocalizedThemeProviderProps) {
  const theme = useMemo(() => createTheme(locale), [locale]);

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
