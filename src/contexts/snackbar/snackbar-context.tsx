'use client';

import {
  createInitialSnackbarState,
  SnackbarAction,
  snackbarReducer,
  SnackbarState,
} from '@/contexts/snackbar/snackbar-reducer';
import { createContext, Dispatch, FC, ReactNode, useContext, useReducer } from 'react';

export interface SnackbarContext {
  dispatchSnackbarAction: Dispatch<SnackbarAction>;
  snackbarState: SnackbarState;
}

const SnackbarContext = createContext<SnackbarContext>({
  dispatchSnackbarAction: () => undefined,
  snackbarState: createInitialSnackbarState(),
});

export function useSnackbarContext() {
  return useContext(SnackbarContext);
}

export interface SnackbarContextProviderProps {
  children: ReactNode;
}

export const SnackbarContextProvider: FC<SnackbarContextProviderProps> = ({ children }) => {
  const [snackbarState, dispatchSnackbarAction] = useReducer(
    snackbarReducer,
    null,
    createInitialSnackbarState
  );

  const snackbarContextValue: SnackbarContext = {
    snackbarState,
    dispatchSnackbarAction,
  };

  return (
    <SnackbarContext.Provider value={snackbarContextValue}>{children}</SnackbarContext.Provider>
  );
};
