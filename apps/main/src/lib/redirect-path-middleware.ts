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
 * Handles URL crawling requests by redirecting them to the /crawl endpoint
 * Example flow:
 * 1. Input URL: http://localhost:3000/https:/example.com/search?q=test&category=books
 * 2. Redirects to: /crawl?url=example.com%2Fsearch%3Fq%3Dtest%26category%3Dbooks
 */
export function redirectPathMiddleware(
  request: NextRequest,
): NextResponse | undefined {
  // Clone URL to avoid mutations
  const url = request.nextUrl.clone();
  const origin = url.origin;
  const pathname = url.pathname;

  // Extract full URL path including search params
  // Example input: /https:/example.com/search?q=test&category=books
  // rawTargetUrlPath: https:/example.com/search?q=test&category=books
  const rawTargetUrlPath = url.href.slice(origin.length + 1);
  // console.log('🚀 ~ rawTargetUrlPath:', rawTargetUrlPath);

  const pathParts = rawTargetUrlPath.split('/');
  const [, firstPathPart] = pathname.split('/');

  // Check if URL starts with a locale (e.g., /en/, /fr/)
  const isLocaleRoute =
    firstPathPart &&
    VALID_LOCALES.includes(firstPathPart.toLowerCase() as LocaleEnum);

  // Skip processing if it's a public route with locale
  // Example: /en/login, /fr/signup
  if (isLocaleRoute) {
    const targetUrlwithoutLocale = pathname.split('/').slice(2).join('/');
    if (isExactPublicRoute(targetUrlwithoutLocale)) {
      return undefined;
    }
  }

  // Find the protocol (http: or https:) in the URL parts
  const protocolIndex = pathParts.findIndex(isValidProtocol);
  if (protocolIndex === -1) {
    return undefined;
  }

  const protocol = pathParts[protocolIndex]?.toLowerCase();

  // Reconstruct the target URL with search parameters
  // Example:
  // targetParts: ["example.com", "search"]
  // searchParams: "q=test&category=books"
  // Result: "example.com/search?q=test&category=books"
  const targetParts = pathParts.slice(protocolIndex + 1);
  const targetUrl = targetParts.join('/');
  const searchParams = url.searchParams.toString();
  const fullTargetUrl = searchParams
    ? `${targetUrl}?${searchParams}`
    : targetUrl;

  // Create the crawl endpoint URL
  const newChatEndpoint = new URL('/', origin);

  // Validate the constructed URL
  // Example: https://example.com/search?q=test&category=books
  const constructedUrl = `${protocol}//${fullTargetUrl}`;
  // console.log('🚀 ~ constructedUrl:', constructedUrl);
  const urlValidation = validateUrlWithProtocol(constructedUrl);

  if (!urlValidation.success) {
    newChatEndpoint.searchParams.set('error', 'invalid_url');
    return NextResponse.redirect(newChatEndpoint.href);
  }

  // Encode the URL for safe transport
  // Input: example.com/search?q=test&category=books
  // Output: example.com%2Fsearch%3Fq%3Dtest%26category%3Dbooks
  const safeUrl = encodeURIComponent(decodeURIComponent(fullTargetUrl));
  // console.log('🚀 ~ safeUrl:', safeUrl);
  newChatEndpoint.searchParams.set('url', safeUrl);

  // Add locale back to crawl endpoint if present
  // Example: /en/crawl instead of /crawl
  if (isLocaleRoute) {
    newChatEndpoint.pathname = `/${firstPathPart}${newChatEndpoint.pathname}`;
  }

  // console.log('🚀 ~ Input URL:', url.href);
  // console.log('🚀 ~ Protocol found:', protocol);
  // console.log('🚀 ~ Target URL before encoding:', fullTargetUrl);
  // console.log('🚀 ~ Final redirect URL:', crawlEndpoint.href);

  const response = NextResponse.redirect(newChatEndpoint.href);
  return response;
}
