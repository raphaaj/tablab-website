import TablatureDownloadFailureNotifier from '@/components/tablature/tablature-download-failure-notifier';
import BaseLayout from '@/components/layout/base-layout';
import { SnackbarProvider } from '@/contexts/snackbar/snackbar-provider';
import { gloriaHallelujah, montserrat, sourceCodePro } from '@/fonts';
import { routing } from '@/i18n/routing';
import { COLOR_PRIMARY_MAIN } from '@/theme/colors';
import LocalizedThemeProvider from '@/theme/localized-theme-provider';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import CssBaseline from '@mui/material/CssBaseline';
import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { type ReactNode } from 'react';

export const viewport: Viewport = {
  themeColor: COLOR_PRIMARY_MAIN,
};

// Paths under an unknown language, such as `/fr.txt`, are not found.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  return {
    title: t('title'),
    description: t('description'),
    icons: { shortcut: '/favicon.ico' },
  };
}

type RootLayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function RootLayout({ children, params }: Readonly<RootLayoutProps>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html
      lang={locale}
      className={`${montserrat.variable} ${sourceCodePro.variable} ${gloriaHallelujah.variable}`}
    >
      <body>
        <AppRouterCacheProvider>
          <LocalizedThemeProvider locale={locale}>
            <CssBaseline />
            <NextIntlClientProvider>
              <SnackbarProvider>
                <TablatureDownloadFailureNotifier />
                <BaseLayout locale={locale}>{children}</BaseLayout>
              </SnackbarProvider>
            </NextIntlClientProvider>
          </LocalizedThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
