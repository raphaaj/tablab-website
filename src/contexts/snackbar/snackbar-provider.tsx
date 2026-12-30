'use client';

import {
  CloseSnackbarAction,
  createInitialSnackbarState,
  DiscardCurrentSnackbarAction,
  EnqueueSnackbarAction,
  ProcessNextSnackbarAction,
  SnackbarData,
  snackbarReducer,
} from '@/contexts/snackbar/snackbar-reducer';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Slide, { SlideProps } from '@mui/material/Slide';
import Snackbar, { SnackbarCloseReason } from '@mui/material/Snackbar';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  createContext,
  FC,
  ReactNode,
  SyntheticEvent,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react';

type ShowSnackbar = (snackbar: SnackbarData) => void;

const ShowSnackbarContext = createContext<ShowSnackbar>(() => undefined);

export function useShowSnackbar(): ShowSnackbar {
  return useContext(ShowSnackbarContext);
}

type SlideTransitionProps = Omit<SlideProps, 'direction'>;

const SlideLeft: FC<SlideTransitionProps> = (props) => <Slide {...props} direction="left" />;

const SlideDown: FC<SlideTransitionProps> = (props) => <Slide {...props} direction="down" />;

export interface SnackbarProviderProps {
  children: ReactNode;
}

export const SnackbarProvider: FC<SnackbarProviderProps> = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [{ currentSnackbar, isSnackbarOpen, snackbarQueueItems }, dispatchSnackbarAction] =
    useReducer(snackbarReducer, null, createInitialSnackbarState);

  const showSnackbar = useCallback<ShowSnackbar>((snackbar) => {
    dispatchSnackbarAction(new EnqueueSnackbarAction(snackbar));
  }, []);

  useEffect(() => {
    if (!snackbarQueueItems.length) return;

    if (!currentSnackbar) {
      dispatchSnackbarAction(new ProcessNextSnackbarAction());
    } else if (isSnackbarOpen) {
      dispatchSnackbarAction(new CloseSnackbarAction());
    }
  }, [currentSnackbar, isSnackbarOpen, snackbarQueueItems]);

  const handleSnackbarCloseEvent = useCallback(
    (_event: SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
      if (reason === 'clickaway') return;

      dispatchSnackbarAction(new CloseSnackbarAction());
    },
    []
  );

  const handleSnackbarClosed = useCallback(() => {
    dispatchSnackbarAction(new DiscardCurrentSnackbarAction());
  }, []);

  return (
    <ShowSnackbarContext.Provider value={showSnackbar}>
      {children}

      <Snackbar
        key={currentSnackbar?.key}
        open={isSnackbarOpen}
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
          severity={currentSnackbar?.snackbar.severity}
          sx={{ width: '100%' }}
        >
          {currentSnackbar?.snackbar.title && (
            <AlertTitle>{currentSnackbar.snackbar.title}</AlertTitle>
          )}
          {currentSnackbar?.snackbar.message}
        </Alert>
      </Snackbar>
    </ShowSnackbarContext.Provider>
  );
};
