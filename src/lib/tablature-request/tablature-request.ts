import 'server-only';
import type { ApiErrorCause, FieldError } from '@/lib/api-error/api-error';
import { MAX_ROWS_LENGTH } from '@/lib/rows-length/rows-length';
import { z } from 'zod';

/** In bytes, for every tablature endpoint. The error message mentions it. */
export const MAX_TABLATURE_REQUEST_BYTES = 1024 * 1024;

/** The fields that every tablature endpoint accepts. Extend it with the ones of a single endpoint. */
export const tablatureRequestSchema = z.strictObject({
  initialSpacing: z.int().min(1),
  instructions: z.string().trim().min(1),
  numberOfStrings: z.int().min(1).max(12),
  observations: z.string().nullish(),
  title: z.string().nullish(),
});

export type TablatureRequest = z.infer<typeof tablatureRequestSchema>;

export const compileTablatureRequestSchema = tablatureRequestSchema.extend({
  rowsLength: z.int().min(15).max(MAX_ROWS_LENGTH),
});

export type CompileTablatureRequest = z.infer<typeof compileTablatureRequestSchema>;

export type CompileTablatureResponse = {
  title: string | null;
  observations: string | null;
  numberOfStrings: number;
  initialSpacing: number;
  rowsLength: number;
  instructions: string;
  tablature: string[][];
};

export type ParsedTablatureRequest<TRequest> =
  { success: true; request: TRequest } | { success: false; cause: ApiErrorCause };

/** Reads the text of a request body, checking it against the schema of the endpoint. */
export function parseTablatureRequest<TRequest>(
  schema: z.ZodType<TRequest>,
  body: string
): ParsedTablatureRequest<TRequest> {
  let fields: unknown;
  try {
    fields = JSON.parse(body);
  } catch {
    return { success: false, cause: { code: 'INVALID_JSON', details: [] } };
  }

  const result = schema.safeParse(fields);
  if (!result.success) {
    const details = result.error.issues.flatMap(toFieldErrors);
    return { success: false, cause: { code: 'VALIDATION_ERROR', details } };
  }

  return { success: true, request: result.data };
}

function toFieldErrors(issue: z.core.$ZodIssue): FieldError[] {
  // Zod reports all the unknown fields together, as one problem of the object that has them.
  const paths =
    issue.code === 'unrecognized_keys'
      ? issue.keys.map((key) => [...issue.path, key])
      : [issue.path];

  return paths.map((path) => ({ field: path.join('.') || null, reason: issue.code }));
}
