import { createApiErrorResponse } from '@/lib/api-error/api-error-response';
import { readRequestBody } from '@/lib/request-body/request-body';
import { selectRequestLanguage } from '@/lib/request-language/request-language';
import {
  compileTablature,
  isSuccessfulTablatureCompilationResult,
} from '@/lib/tablature-compiler/tablature-compiler';
import { createTablaturePdf, getPdfRowsLength } from '@/lib/tablature-pdf/tablature-pdf';
import {
  MAX_TABLATURE_REQUEST_SIZE,
  parseTablatureRequest,
  tablatureRequestSchema,
} from '@/lib/tablature-request/tablature-request';

export async function POST(request: Request): Promise<Response> {
  const locale = selectRequestLanguage(request.headers.get('Accept-Language'));

  try {
    const body = await readRequestBody(request, MAX_TABLATURE_REQUEST_SIZE);
    if (body === null) {
      return await createApiErrorResponse({ code: 'REQUEST_TOO_LARGE', details: [] }, locale);
    }

    const parsedRequest = parseTablatureRequest(tablatureRequestSchema, body);
    if (!parsedRequest.success) return await createApiErrorResponse(parsedRequest.cause, locale);

    const { initialSpacing, instructions, numberOfStrings, observations, title } =
      parsedRequest.request;

    const result = await compileTablature(instructions, {
      initialSpacing,
      numberOfStrings,
      rowsLength: getPdfRowsLength(numberOfStrings),
      locale,
    });
    if (!isSuccessfulTablatureCompilationResult(result)) {
      return await createApiErrorResponse(
        { code: 'COMPILATION_ERROR', details: result.compilationErrors },
        locale
      );
    }

    const pdf = await createTablaturePdf({
      title,
      observations,
      blocks: result.compiledTablature.tablature,
    });

    return new Response(pdf, {
      headers: {
        'Content-Disposition': 'attachment; filename=tablature.pdf',
        'Content-Language': locale,
        'Content-Type': 'application/pdf',
      },
    });
  } catch (error) {
    console.error(error);
    return await createApiErrorResponse({ code: 'INTERNAL_ERROR', details: [] }, locale);
  }
}
