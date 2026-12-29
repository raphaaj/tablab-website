'use client';

import { Dispatch, SetStateAction, useEffect, useState } from 'react';

const statesInUse = new Map<string, unknown>();

// A change of language replaces the whole page, which would lose a `useState`. The new page is
// rendered while the old one is still there, so it can start from the state of the old one.
export function useStateAcrossLanguages<TState>(
  key: string,
  initialState: TState
): [TState, Dispatch<SetStateAction<TState>>] {
  const [state, setState] = useState<TState>(() =>
    statesInUse.has(key) ? (statesInUse.get(key) as TState) : initialState
  );

  useEffect(() => {
    statesInUse.set(key, state);
    // The old page is cleaned up before the new one gets here.
    return () => {
      statesInUse.delete(key);
    };
  }, [key, state]);

  return [state, setState];
}
