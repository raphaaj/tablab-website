import { routing } from '@/i18n/routing';
import { selectRequestLanguage } from '@/lib/request-language/request-language';
import createMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';

const handleLanguageRouting = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  // next-intl would pick the "closest" language for an unsupported one, such as English for Bengali.
  // It is given the language already selected instead, in the same way as in the API.
  const headers = new Headers(request.headers);
  headers.set('Accept-Language', selectRequestLanguage(headers.get('Accept-Language')));

  const response = handleLanguageRouting(new NextRequest(request, { headers }));

  // next-intl also remembers the language of any page that is opened. Only the language menu, which
  // sets the cookie in the browser, is a choice: following someone's link isn't.
  response.headers.delete('set-cookie');

  return response;
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};
