import 'server-only';

import type { SupportedLocale } from '@/i18n/locales';
import { createApiErrorResponse } from '@/lib/api-error/api-error-response';
import { readRequestBody } from '@/lib/request-body/request-body';
import { selectRequestLanguage } from '@/lib/request-language/request-language';
import {
  compileTablature,
  isSuccessfulTablatureCompilationResult,
} from '@/lib/tablature-compiler/tablature-compiler';
import {
  MAX_TABLATURE_REQUEST_BYTES,
  parseTablatureRequest,
  TablatureRequest,
} from '@/lib/tablature-request/tablature-request';
import type { z } from 'zod';

export type TablatureEndpoint<TRequest extends TablatureRequest> = {
  schema: z.ZodType<TRequest>;
  getRowsLength: (request: TRequest) => number;
  /** Creates the response with the blocks of the compiled tablature. */
  createResponse: (
    request: TRequest,
    blocks: string[][],
    locale: SupportedLocale
  ) => Response | Promise<Response>;
};

/** Answers a request with its compiled tablature, or with the error that prevents it. */
export async function respondToTablatureRequest<TRequest extends TablatureRequest>(
  request: Request,
  { schema, getRowsLength, createResponse }: TablatureEndpoint<TRequest>
): Promise<Response> {
  const locale = selectRequestLanguage(request.headers.get('Accept-Language'));

  try {
    const body = await readRequestBody(request, MAX_TABLATURE_REQUEST_BYTES);
    if (body === null) {
      return await createApiErrorResponse({ code: 'REQUEST_TOO_LARGE', details: [] }, locale);
    }

    const parsedRequest = parseTablatureRequest(schema, body);
    if (!parsedRequest.success) return await createApiErrorResponse(parsedRequest.cause, locale);

    const { initialSpacing, instructions, numberOfStrings } = parsedRequest.request;
    const result = await compileTablature(instructions, {
      initialSpacing,
      numberOfStrings,
      rowsLength: getRowsLength(parsedRequest.request),
      locale,
    });
    if (!isSuccessfulTablatureCompilationResult(result)) {
      return await createApiErrorResponse(
        { code: 'COMPILATION_ERROR', details: result.compilationErrors },
        locale
      );
    }

    return await createResponse(parsedRequest.request, result.compiledTablature.tablature, locale);
  } catch (error) {
    console.error(error);
    return await createApiErrorResponse({ code: 'INTERNAL_ERROR', details: [] }, locale);
  }
}
