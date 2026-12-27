import type { SupportedLocale } from '@/i18n/locales';
import { getTranslations } from 'next-intl/server';
import type { ApiError, ApiErrorCause } from '@/lib/api-error/api-error';

const STATUS_BY_CODE: Record<ApiErrorCause['code'], number> = {
  VALIDATION_ERROR: 400,
  INVALID_JSON: 400,
  REQUEST_TOO_LARGE: 413,
  COMPILATION_ERROR: 422,
  INTERNAL_ERROR: 500,
};

/** Creates the response for an error, with the message in the given language. */
export async function createApiErrorResponse(
  cause: ApiErrorCause,
  locale: SupportedLocale
): Promise<Response> {
  const t = await getTranslations({ locale, namespace: 'errors' });
  const error: ApiError = { ...cause, message: t(cause.code) };

  return Response.json(error, {
    status: STATUS_BY_CODE[cause.code],
    headers: { 'Content-Language': locale },
  });
}
