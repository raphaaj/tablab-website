'use client';

import { Dispatch, SetStateAction, useEffect, useState } from 'react';

const statesInUse = new Map<string, unknown>();

/**
 * A `useState` that survives a change of language, which replaces the whole page. The new page is
 * rendered while the old one is still there, so it can start from the state of the old one. As
 * with `useState`, the state is lost when the user goes to a page that doesn't use it.
 */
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
