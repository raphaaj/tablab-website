import { createApiErrorResponse } from '@/lib/api-error/api-error-response';
import { readRequestBody } from '@/lib/request-body/request-body';
import { selectRequestLanguage } from '@/lib/request-language/request-language';
import {
  compileTablature,
  isSuccessfulTablatureCompilationResult,
} from '@/lib/tablature-compiler/tablature-compiler';
import {
  compileTablatureRequestSchema,
  CompileTablatureResponse,
  MAX_TABLATURE_REQUEST_SIZE,
  parseTablatureRequest,
} from '@/lib/tablature-request/tablature-request';

export async function POST(request: Request): Promise<Response> {
  const locale = selectRequestLanguage(request.headers.get('Accept-Language'));

  try {
    const body = await readRequestBody(request, MAX_TABLATURE_REQUEST_SIZE);
    if (body === null) {
      return await createApiErrorResponse({ code: 'REQUEST_TOO_LARGE', details: [] }, locale);
    }

    const parsedRequest = parseTablatureRequest(compileTablatureRequestSchema, body);
    if (!parsedRequest.success) return await createApiErrorResponse(parsedRequest.cause, locale);

    const { initialSpacing, instructions, numberOfStrings, observations, rowsLength, title } =
      parsedRequest.request;

    const result = await compileTablature(instructions, {
      initialSpacing,
      numberOfStrings,
      rowsLength,
      locale,
    });
    if (!isSuccessfulTablatureCompilationResult(result)) {
      return await createApiErrorResponse(
        { code: 'COMPILATION_ERROR', details: result.compilationErrors },
        locale
      );
    }

    const response: CompileTablatureResponse = {
      // Empty texts are the same as absent ones.
      title: title || null,
      observations: observations || null,
      numberOfStrings,
      initialSpacing,
      rowsLength,
      instructions,
      tablature: result.compiledTablature.tablature,
    };

    return Response.json(response, { status: 201, headers: { 'Content-Language': locale } });
  } catch (error) {
    console.error(error);
    return await createApiErrorResponse({ code: 'INTERNAL_ERROR', details: [] }, locale);
  }
}
