import { routing } from '@/i18n/routing';
import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';

const handleLanguageRouting = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const response = handleLanguageRouting(request);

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
