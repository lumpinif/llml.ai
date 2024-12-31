import { updateSession } from '@llml/supabase/middleware';
import { createI18nMiddleware } from 'next-international/middleware';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { encodeUrlSegment, extractUrlAndLocale } from './utils/url-handlers';

export type LocaleEnum = (typeof VALID_LOCALES)[number];
export const VALID_LOCALES = ['en', 'cn', 'fr'] as const;
// Create an internationalization middleware instance
// This handles language routing and localization
const I18nMiddleware = createI18nMiddleware({
  locales: VALID_LOCALES,
  defaultLocale: 'en',
  urlMappingStrategy: 'rewrite',
});

export async function middleware(request: NextRequest) {
  // Clean URL first if it contains a protocol
  if (
    request.nextUrl.pathname.includes('https:') ||
    request.nextUrl.pathname.includes('http:')
  ) {
    // Get the full URL including query parameters
    const urlWithoutLeadingSlash = request.nextUrl.pathname.slice(1);
    const searchParams = request.nextUrl.search;

    // Normalize the URL by ensuring only one protocol prefix
    const normalizedUrl =
      urlWithoutLeadingSlash.replace(/^https?:\/?\/?/i, 'https://') +
      searchParams;

    const redirectUrl = new URL('/crawl', request.url);
    redirectUrl.searchParams.set('url', normalizedUrl);
    return NextResponse.redirect(redirectUrl);
  }

  // First, apply the I18n middleware
  const i18nResponse = I18nMiddleware(request);

  // Update the user session and apply I18n middleware
  // This handles authentication and sets up language preferences
  // Then, update the Supabase session
  const { response, user } = await updateSession(request, i18nResponse);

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

  const pathname = request.nextUrl.pathname;

  const { url: urlPart, locale } = extractUrlAndLocale(pathname);

  if (urlPart) {
    // Clean and encode the URL part
    const encodedUrl = encodeUrlSegment(urlPart);
    const newPathname = `/${locale}/${encodedUrl}`;

    if (newPathname !== pathname) {
      request.nextUrl.pathname = newPathname;

      return NextResponse.rewrite(request.nextUrl);
    }
  }

  return response;
}

// Configuration for which routes the middleware should run on
export const config = {
  matcher: [
    // Match all routes, including those without a locale prefix
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
