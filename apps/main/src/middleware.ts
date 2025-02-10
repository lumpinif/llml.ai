import { updateSession } from '@llml/supabase/middleware';
import { createI18nMiddleware } from 'next-international/middleware';
import type { NextRequest, NextResponse } from 'next/server';
import { redirectPathMiddleware } from './lib/redirect-path-middleware';

export type LocaleEnum = (typeof VALID_LOCALES)[number];
export const VALID_LOCALES = ['en', 'cn', 'fr'] as const;
export const URL_MAPPING_STRATEGY = 'rewrite' as const;

const I18nMiddleware = createI18nMiddleware({
  locales: [...VALID_LOCALES],
  defaultLocale: 'en',
  urlMappingStrategy: URL_MAPPING_STRATEGY,
});

export async function middleware(request: NextRequest): Promise<NextResponse> {
  // First update the session
  const sessionResponse = await updateSession(request);

  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // Then check for URL crawling before i18n
  if (pathname.includes('http:') || pathname.includes('https:')) {
    const response = redirectPathMiddleware(request);
    if (response) {
      // Preserve session headers in redirect response
      sessionResponse.headers.forEach((value, key) => {
        response.headers.set(key, value);
      });
      return response;
    }
  }

  // Finally apply i18n middleware
  const i18nResponse = I18nMiddleware(request);

  // Preserve session headers in i18n response
  sessionResponse.headers.forEach((value, key) => {
    i18nResponse.headers.set(key, value);
  });

  return i18nResponse;
}

export const config = {
  matcher: [
    // Match all paths except static files and API routes
    '/((?!_next/static|_next/image|favicon.ico|api|monitoring).*)',
  ],
};
