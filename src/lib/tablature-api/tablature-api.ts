import type { ApiError } from '@/lib/api-error/api-error';
import type { TablatureInstructionCompilationError } from '@/lib/tablature-compiler/tablature-compiler';
import type {
  CompileTablatureRequest,
  CompileTablatureResponse,
} from '@/lib/tablature-request/tablature-request';

export type TablatureApiRequestOptions = {
  /** The language of the messages in the response. */
  locale: string;
  signal?: AbortSignal;
};

export type RequestedCompilation =
  | { success: true; tablature: CompileTablatureResponse }
  | { success: false; compilationErrors: TablatureInstructionCompilationError[] };

/** Compiles a tablature through the API. Rejects when it fails for any reason but the instructions. */
export async function requestTablatureCompilation(
  request: CompileTablatureRequest,
  { locale, signal }: TablatureApiRequestOptions
): Promise<RequestedCompilation> {
  const response = await fetch('/api/tablature', {
    method: 'POST',
    body: JSON.stringify(request),
    headers: { 'Accept-Language': locale, 'Content-Type': 'application/json' },
    signal,
  });

  if (response.status === 201) {
    return { success: true, tablature: (await response.json()) as CompileTablatureResponse };
  }

  if (response.status === 422) {
    const error = (await response.json()) as ApiError;
    if (error.code === 'COMPILATION_ERROR') {
      return { success: false, compilationErrors: error.details };
    }
  }

  throw new Error(`The tablature could not be compiled (status ${response.status})`);
}
