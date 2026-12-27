'use client';

import { useStateAcrossLanguages } from '@/hooks/use-state-across-languages';
import { requestTablatureCompilation } from '@/lib/tablature-api/tablature-api';
import type { TablatureInstructionCompilationError } from '@/lib/tablature-compiler/tablature-compiler';
import type {
  CompileTablatureRequest,
  CompileTablatureResponse,
} from '@/lib/tablature-request/tablature-request';
import { useEffect } from 'react';

export type TablatureCompilation =
  | { status: 'idle' }
  | { status: 'compiling'; request: CompileTablatureRequest }
  /** The tablature comes with the values it was compiled from, whatever is in the form since. */
  | { status: 'compiled'; tablature: CompileTablatureResponse }
  | { status: 'invalid'; compilationErrors: TablatureInstructionCompilationError[] }
  | { status: 'failed' };

/** Compiles one tablature at a time: only the latest request can change the result. */
export function useTablatureCompilation(locale: string) {
  const [compilation, setCompilation] = useStateAcrossLanguages<TablatureCompilation>(
    'tablature-compilation',
    { status: 'idle' }
  );

  useEffect(() => {
    if (compilation.status !== 'compiling') return;

    const abortController = new AbortController();
    const finish = (result: TablatureCompilation) => {
      if (!abortController.signal.aborted) setCompilation(result);
    };

    requestTablatureCompilation(compilation.request, {
      locale,
      signal: abortController.signal,
    }).then(
      (response) =>
        finish(
          response.success
            ? { status: 'compiled', tablature: response.tablature }
            : { status: 'invalid', compilationErrors: response.compilationErrors }
        ),
      () => finish({ status: 'failed' })
    );

    // Runs when there is a newer request, or when the user leaves the page.
    return () => abortController.abort();
  }, [compilation, locale, setCompilation]);

  return {
    compilation,
    compile: (request: CompileTablatureRequest) => setCompilation({ status: 'compiling', request }),
    reset: () => setCompilation({ status: 'idle' }),
  };
}
