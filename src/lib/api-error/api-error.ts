import type { TablatureInstructionCompilationError } from '@/lib/tablature-compiler/tablature-compiler';
import type { core } from 'zod';

/** One problem with the fields of a request. */
export type FieldError = {
  /** The name of the field, or null when the problem is the request body as a whole. */
  field: string | null;
  reason: core.$ZodIssue['code'];
};

/** What went wrong, before being explained in the language of the request. */
export type ApiErrorCause =
  | { code: 'VALIDATION_ERROR'; details: FieldError[] }
  | { code: 'INVALID_JSON'; details: [] }
  | { code: 'REQUEST_TOO_LARGE'; details: [] }
  | { code: 'COMPILATION_ERROR'; details: TablatureInstructionCompilationError[] }
  | { code: 'INTERNAL_ERROR'; details: [] };

/** The body of every error response that has one. */
export type ApiError = ApiErrorCause & { message: string };
