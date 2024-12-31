import { updateSession } from '@llml/supabase/middleware';
import { createI18nMiddleware } from 'next-international/middleware';
import type { NextRequest } from 'next/server';
import { redirectPathMiddleware } from './lib/redirect-path-middleware';

export type LocaleEnum = (typeof VALID_LOCALES)[number];
export const VALID_LOCALES = ['en', 'cn', 'fr'] as const;
export const URL_MAPPING_STRATEGY = 'rewrite' as const;
// Create an internationalization middleware instance
// This handles language routing and localization
const I18nMiddleware = createI18nMiddleware({
  locales: [...VALID_LOCALES],
  defaultLocale: 'en',
  urlMappingStrategy: URL_MAPPING_STRATEGY,
});

export async function middleware(request: NextRequest) {
  // First, apply the I18n middleware and update the user session
  const supabaseResponse = await updateSession(
    request,
    I18nMiddleware(request),
  );

  // redirect crawling page
  const response = redirectPathMiddleware(request, supabaseResponse);

  return response;
}

// Configuration for which routes the middleware should run on
export const config = {
  matcher: [
    /*
     ** Match all request paths except for the ones starting with:
     ** - _next/static (static files)
     ** - _next/image (image optimization files)
     ** - favicon.ico (favicon file)
     ** Feel free to modify this pattern to include more paths.
     */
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
