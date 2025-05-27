import { PUBLIC_ROUTES } from '@/config/routes';
import { type LocaleEnum, VALID_LOCALES } from '@/middleware';
import { validateUrlWithProtocol } from '@/utils/urls/url-validator-transformer';
import { type NextRequest, NextResponse } from 'next/server';

const SUPPORTED_PROTOCOLS = ['https:', 'http:'] as const;
type Protocol = (typeof SUPPORTED_PROTOCOLS)[number];

/**
 * Checks if a given value is a valid protocol (http: or https:)
 * @param value The value to check
 * @returns True if the value is a valid protocol, false otherwise
 */
function isValidProtocol(value: string): value is Protocol {
  return SUPPORTED_PROTOCOLS.includes(value.toLowerCase() as Protocol);
}

/**
 * Checks if a given path is an exact match for a public route
 * @param path The path to check
 * @returns True if the path is an exact match for a public route, false otherwise
 */
function isExactPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.some((route) => {
    // Remove leading slash for comparison
    const cleanRoute = route.slice(1);
    // Exact match or match with trailing slash
    return path === cleanRoute || path === `${cleanRoute}/`;
  });
}

/**
 * Handles URL crawling requests by redirecting them to the / endpoint
 * Example flow:
 * 1. Input URL: http://localhost:3000/https:/example.com/search?q=test&category=books
 * 2. Redirects to: /?url=example.com%2Fsearch%3Fq%3Dtest%26category%3Dbooks
 */
export function redirectPathMiddleware(
  request: NextRequest,
): NextResponse | undefined {
  const url = request.nextUrl.clone();
  const origin = url.origin;
  const pathname = url.pathname;

  const rawTargetUrlPath = url.href.slice(origin.length + 1);
  const pathParts = rawTargetUrlPath.split('/');
  const [, firstPathPart] = pathname.split('/');

  const isLocaleRoute =
    firstPathPart &&
    VALID_LOCALES.includes(firstPathPart.toLowerCase() as LocaleEnum);

  if (isLocaleRoute) {
    const targetUrlwithoutLocale = pathname.split('/').slice(2).join('/');
    if (isExactPublicRoute(targetUrlwithoutLocale)) {
      return undefined;
    }
  }

  const protocolIndex = pathParts.findIndex(isValidProtocol);
  if (protocolIndex === -1) {
    return undefined;
  }

  const protocol = pathParts[protocolIndex]?.toLowerCase();
  const targetParts = pathParts.slice(protocolIndex + 1);
  const targetUrl = targetParts.join('/');
  const searchParams = url.searchParams.toString();
  const fullTargetUrl = searchParams
    ? `${targetUrl}?${searchParams}`
    : targetUrl;

  const constructedUrl = `${protocol}//${fullTargetUrl}`;
  const urlValidation = validateUrlWithProtocol(constructedUrl);

  if (!urlValidation.success) {
    const response = NextResponse.redirect(new URL('/', origin));
    response.headers.set('x-browser-url-error', 'invalid_url');
    return response;
  }

  // Redirect to clean URL (optionally with locale)
  const cleanPath = isLocaleRoute ? `/${firstPathPart}` : '/';
  const response = NextResponse.redirect(new URL(cleanPath, origin));
  // You CANNOT set custom headers on a redirect response that the client will see.
  // If you need to persist the target URL, use a cookie or session
  // Example: set a cookie with the target URL
  response.cookies.set('browser-target-url', constructedUrl, {
    path: cleanPath,
  });
  if (isLocaleRoute) {
    response.cookies.set('browser-locale', firstPathPart, { path: cleanPath });
  }
  return response;
}
