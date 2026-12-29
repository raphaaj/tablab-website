import type { TablatureInstructionCompilationError } from '@/lib/tablature-compiler/tablature-compiler';
import type { core } from 'zod';

export type FieldError = {
  field: string | null;
  reason: core.$ZodIssue['code'];
};

export type ApiErrorCause =
  | { code: 'VALIDATION_ERROR'; details: FieldError[] }
  | { code: 'INVALID_JSON'; details: [] }
  | { code: 'REQUEST_TOO_LARGE'; details: [] }
  | { code: 'COMPILATION_ERROR'; details: TablatureInstructionCompilationError[] }
  | { code: 'INTERNAL_ERROR'; details: [] };

export type ApiError = ApiErrorCause & { message: string };
