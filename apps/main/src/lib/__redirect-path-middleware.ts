import { PUBLIC_ROUTES } from '@/config/routes';
import { type LocaleEnum, VALID_LOCALES } from '@/middleware';
import { validateUrlWithProtocol } from '@/utils/url-validator-transformer';
import { type NextRequest, NextResponse } from 'next/server';

const SUPPORTED_PROTOCOLS = ['https:', 'http:'] as const;
type Protocol = (typeof SUPPORTED_PROTOCOLS)[number];

function isValidProtocol(value: string): value is Protocol {
  return SUPPORTED_PROTOCOLS.includes(value.toLowerCase() as Protocol);
}

function isExactPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.some((route) => {
    // Remove leading slash for comparison
    const cleanRoute = route.slice(1);
    // Exact match or match with trailing slash
    return path === cleanRoute || path === `${cleanRoute}/`;
  });
}

export function redirectPathMiddleware(
  request: NextRequest,
  supabaseResponse: NextResponse,
): NextResponse {
  const requestUrl = request.nextUrl.clone();
  const origin = request.nextUrl.origin;
  const pathname = request.nextUrl.pathname;
  // e.g.  /en/https:/example.com/search
  const rawTargetUrlPath = requestUrl.href.slice(origin.length + 1);
  console.log('🚀 ~ rawTargetUrlPath:', rawTargetUrlPath);
  // http://localhost:3000/https:/example.com/search?q=test&category=books ->  en/https:/example.com/search?q=test&category=books (NOTE: '//' is might transformed to '/' by default)

  const pathParts = rawTargetUrlPath.split('/');
  // e.g. [ 'en', 'https:', 'example.com', 'search?q=test&category=books' ] (locale can be included)
  const [, firstPathPart] = pathname.split('/');

  // Safe locale check
  const isLocaleRoute =
    firstPathPart &&
    VALID_LOCALES.includes(firstPathPart.toLowerCase() as LocaleEnum);

  // Handle public routes
  if (isLocaleRoute) {
    const targetUrlwithoutLocale = pathname.split('/').slice(2).join('/');

    if (isExactPublicRoute(targetUrlwithoutLocale)) {
      // Instead of returning supabaseResponse directly, rewrite the URL
      return NextResponse.rewrite(new URL(request.url), {
        headers: supabaseResponse.headers,
      });
    }
  }

  const protocolIndex = pathParts.findIndex(isValidProtocol);
  const hasValidProtocol = protocolIndex !== -1;
  console.log('🚀 ~ hasValidProtocol:', hasValidProtocol);

  if (!hasValidProtocol) {
    // Instead of returning supabaseResponse directly, rewrite the URL
    return NextResponse.rewrite(new URL(request.url), {
      headers: supabaseResponse.headers,
    });
  }

  const crawlEndpoint = new URL('/crawl', origin);
  const targetUrl = pathParts.slice(protocolIndex + 1).join('/');
  // target url without protocol, e.g. example.com/search?q=test&category=books
  const protocol = pathParts[protocolIndex]?.toLowerCase();

  try {
    // validate the target url
    const constructedUrl = `${protocol}//${targetUrl}`;
    const urlValidation = validateUrlWithProtocol(constructedUrl);

    if (!urlValidation.success) {
      crawlEndpoint.searchParams.set('error', 'invalid_url');
      return NextResponse.redirect(crawlEndpoint.href, {
        headers: supabaseResponse.headers,
      });
    }

    // Ensure URL is properly encoded exactly once
    const safeUrl = encodeURIComponent(decodeURIComponent(targetUrl));
    crawlEndpoint.searchParams.set('url', safeUrl);

    return NextResponse.redirect(crawlEndpoint.href, {
      headers: supabaseResponse.headers,
    });
  } catch (error) {
    console.error('Error processing URL:', error);
    crawlEndpoint.searchParams.set('error', 'processing_error');
    return NextResponse.redirect(crawlEndpoint.href, {
      headers: supabaseResponse.headers,
    });
  }
}
