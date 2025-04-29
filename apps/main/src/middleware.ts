import { updateSession } from '@llml/supabase/updateSession.middleware';
import type { NextRequest, NextResponse } from 'next/server';
import { redirectPathMiddleware } from './lib/redirect-path-middleware';

export type LocaleEnum = (typeof VALID_LOCALES)[number];
export const VALID_LOCALES = ['en', 'cn', 'fr'] as const;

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

  return sessionResponse;
}

export const config = {
  matcher: [
    // Match all paths except static files and API routes
    '/((?!_next/static|_next/image|favicon.ico|api|monitoring).*)',
  ],
};
