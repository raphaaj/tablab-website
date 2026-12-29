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
  | { status: 'compiled'; tablature: CompileTablatureResponse }
  | {
      status: 'invalid';
      compilationErrors: TablatureInstructionCompilationError[];
      locale: string;
      request: CompileTablatureRequest;
    }
  | { status: 'failed' };

export function useTablatureCompilation(locale: string) {
  const [compilation, setCompilation] = useStateAcrossLanguages<TablatureCompilation>(
    'tablature-compilation',
    { status: 'idle' }
  );

  useEffect(() => {
    const isCompiling = compilation.status === 'compiling';
    const isInAnotherLanguage = compilation.status === 'invalid' && compilation.locale !== locale;
    if (!isCompiling && !isInAnotherLanguage) return;

    const { request } = compilation;
    const abortController = new AbortController();
    const finish = (result: TablatureCompilation) => {
      if (!abortController.signal.aborted) setCompilation(result);
    };

    requestTablatureCompilation(request, {
      locale,
      signal: abortController.signal,
    }).then(
      (response) =>
        finish(
          response.success
            ? { status: 'compiled', tablature: response.tablature }
            : {
                status: 'invalid',
                compilationErrors: response.compilationErrors,
                locale,
                request,
              }
        ),
      () => {
        // Errors in another language are better than none.
        if (isCompiling) finish({ status: 'failed' });
      }
    );

    return () => abortController.abort();
  }, [compilation, locale, setCompilation]);

  return {
    compilation,
    compile: (request: CompileTablatureRequest) => setCompilation({ status: 'compiling', request }),
    reset: () => setCompilation({ status: 'idle' }),
  };
}
