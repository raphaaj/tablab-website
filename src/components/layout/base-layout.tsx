'use client';

import TopAppBar from '@/components/layout/top-app-bar';
import { useSnackbarContext } from '@/contexts/snackbar/snackbar-context';
import {
  CloseSnackbarAction,
  DiscardCurrentSnackbarAction,
  EnqueueSnackbarAction,
  ProcessNextSnackbarAction,
} from '@/contexts/snackbar/snackbar-reducer';
import { useTablatureDownloadFailure } from '@/hooks/use-tablature-download';
import { usePathname } from '@/i18n/navigation';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Slide, { SlideProps } from '@mui/material/Slide';
import Snackbar, { SnackbarCloseReason } from '@mui/material/Snackbar';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { FC, ReactNode, SyntheticEvent, useCallback, useEffect } from 'react';

const BottomAppBar = dynamic(() => import('@/components/layout/bottom-app-bar'), { ssr: false });

export interface BaseLayoutProps {
  children?: ReactNode;
  locale: string;
}

type SlideTransitionProps = Omit<SlideProps, 'direction'>;

const SlideLeft: FC<SlideTransitionProps> = (props) => <Slide {...props} direction="left" />;

const SlideDown: FC<SlideTransitionProps> = (props) => <Slide {...props} direction="down" />;

const BaseLayout: FC<BaseLayoutProps> = ({ children, locale }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const currentPath = usePathname();

  const { snackbarState, dispatchSnackbarAction } = useSnackbarContext();

  const tDownload = useTranslations('editor.download');
  const notifyDownloadFailure = useCallback(() => {
    dispatchSnackbarAction(
      new EnqueueSnackbarAction({
        severity: 'error',
        title: tDownload('error.title'),
        message: tDownload('error.message'),
      })
    );
  }, [dispatchSnackbarAction, tDownload]);
  useTablatureDownloadFailure(notifyDownloadFailure);

  useEffect(() => {
    if (snackbarState.snackbarQueueItems.length && !snackbarState.currentSnackbar) {
      dispatchSnackbarAction(new ProcessNextSnackbarAction());
    } else if (
      snackbarState.snackbarQueueItems.length &&
      snackbarState.currentSnackbar &&
      snackbarState.isSnackbarOpen
    ) {
      dispatchSnackbarAction(new CloseSnackbarAction());
    }
  }, [snackbarState, dispatchSnackbarAction]);

  const handleSnackbarCloseEvent = useCallback(
    (_event: SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
      if (reason === 'clickaway') return;

      dispatchSnackbarAction(new CloseSnackbarAction());
    },
    [dispatchSnackbarAction]
  );

  const handleSnackbarClosed = useCallback(() => {
    dispatchSnackbarAction(new DiscardCurrentSnackbarAction());
  }, [dispatchSnackbarAction]);

  return (
    <>
      <TopAppBar showMenu={!isMobile} currentPath={currentPath} locale={locale} />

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

      <Snackbar
        key={snackbarState.currentSnackbar?.key}
        open={snackbarState.isSnackbarOpen}
        autoHideDuration={5000}
        onClose={handleSnackbarCloseEvent}
        anchorOrigin={{
          vertical: isMobile ? 'top' : 'bottom',
          horizontal: 'right',
        }}
        slots={{ transition: isMobile ? SlideDown : SlideLeft }}
        slotProps={{ transition: { onExited: handleSnackbarClosed } }}
      >
        <Alert
          onClose={handleSnackbarCloseEvent}
          severity={snackbarState.currentSnackbar?.snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbarState.currentSnackbar?.snackbar.title && (
            <AlertTitle>{snackbarState.currentSnackbar?.snackbar.title}</AlertTitle>
          )}
          {snackbarState.currentSnackbar?.snackbar.message}
        </Alert>
      </Snackbar>

      {isMobile && <BottomAppBar currentPath={currentPath} locale={locale} />}
    </>
  );
};

export default BaseLayout;
