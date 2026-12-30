'use client';

import TopAppBar from '@/components/layout/top-app-bar';
import { usePathname } from '@/i18n/navigation';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import dynamic from 'next/dynamic';
import { FC, ReactNode } from 'react';

const BottomAppBar = dynamic(() => import('@/components/layout/bottom-app-bar'), { ssr: false });

export interface BaseLayoutProps {
  children?: ReactNode;
  locale: string;
}

const BaseLayout: FC<BaseLayoutProps> = ({ children, locale }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const currentPath = usePathname();

  return (
    <>
      <TopAppBar currentPath={currentPath} locale={locale} />

      <Box
        sx={(theme) => ({
          mx: 2,
          [theme.breakpoints.up('md')]: {
            mt: '3rem',
            mb: '7rem',
          },
          [theme.breakpoints.down('md')]: {
            mt: '1.5rem',
            mb: '4.5rem',
          },
        })}
      >
        <Grid container sx={{ justifyContent: 'center' }}>
          <Grid size={{ xs: 12, md: 10, lg: 8 }}>
            <main>{children}</main>
          </Grid>
        </Grid>
      </Box>

      {isMobile && <BottomAppBar currentPath={currentPath} locale={locale} />}
    </>
  );
};

export default BaseLayout;
