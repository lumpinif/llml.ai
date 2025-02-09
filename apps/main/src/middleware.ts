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

/* Important: keep the comments in this file. This is the Logic to handle authentication and public routes - Routes protection for our app, and it might be used later.
 */
// const nextUrl = request.nextUrl;
// const pathnameLocale = nextUrl.pathname.split("/", 2)?.[1];

// // Remove the locale from the pathname
// const pathnameWithoutLocale = pathnameLocale
//   ? nextUrl.pathname.slice(pathnameLocale.length + 1)
//   : nextUrl.pathname;

// // Create a new URL without the locale in the pathname
// const newUrlWithoutLocale = new URL(
//   pathnameWithoutLocale || "/",
//   request.url,
// );

// const isPublicRoute = PUBLIC_ROUTES.some((route) =>
//   newUrlWithoutLocale.pathname.startsWith(route),
// );

// // Not authenticated
// if (!user && !isPublicRoute) {
//   const encodedSearchParams = `${newUrlWithoutLocale.pathname.substring(1)}${newUrlWithoutLocale.search}`;

//   const loginUrl = new URL(`/${pathnameLocale}/login`, request.url);

//   if (encodedSearchParams) {
//     loginUrl.searchParams.append("redirect_to", encodedSearchParams);
//   }

//   return NextResponse.redirect(loginUrl);
// }

// // Authenticated but trying to access public route
// if (user && isPublicRoute && newUrlWithoutLocale.pathname !== "/") {
//   const redirectUrl = new URL(`/${pathnameLocale}/`, request.url);

//   return NextResponse.redirect(redirectUrl);
// }
