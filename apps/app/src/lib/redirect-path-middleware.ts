import { type LocaleEnum, VALID_LOCALES } from '@/middleware';
import { validateUrlWithProtocol } from '@/utils/url-validator-transformer';
import { type NextRequest, NextResponse } from 'next/server';

export const redirectPathMiddleware = (
  request: NextRequest,
  supabaseResponse: NextResponse,
): NextResponse => {
  const requestUrl = request.nextUrl.clone();
  const origin = request.nextUrl.origin;
  const pathname = request.nextUrl.pathname;
  const rawTargetUrlPath = requestUrl.href.slice(origin.length + 1);
  // http://localhost:3000/https:/example.com/search?q=test&category=books ->  cn/https:/example.com/search?q=test&category=books (NOTE: '//' is might transformed to '/' by default)

  const pathParts = rawTargetUrlPath.split('/');
  // e.g. [ 'cn', 'https:', 'example.com', 'search?q=test&category=books' ] (locale can be included)

  // remove the locale and check if the url is starts with known paths
  if (
    pathname.split('/')[1] &&
    VALID_LOCALES.includes(pathname.split('/')[1] as LocaleEnum)
  ) {
    const targetUrlwithoutLocale = pathname.split('/').slice(2).join('/');

    // check if the url is starts with known paths
    // TODO: ADD MORE KNOWN PATHS HERE
    if (targetUrlwithoutLocale.startsWith('login')) {
      return supabaseResponse;
    }
  }

  // find the index of the protocol in the path parts
  const protocolIndex = pathParts.findIndex(
    (part) => part === 'https:' || part === 'http:',
  );

  if (
    protocolIndex !== -1 &&
    (pathParts[protocolIndex] === 'https:' ||
      pathParts[protocolIndex] === 'http:')
  ) {
    const crawlEndpoint = new URL('/crawl', requestUrl.origin);
    const targetUrl = pathParts.slice(protocolIndex + 1).join('/');
    // target url without protocol, e.g. example.com/search?q=test&category=books

    // validate the target url
    const constructedUrl = `${pathParts[protocolIndex]}//${targetUrl}`;
    const urlResult = validateUrlWithProtocol(constructedUrl);
    if (!urlResult.success) {
      console.error(
        'Invalid target URL, please check and try again',
        urlResult.error,
      );
      return NextResponse.redirect(crawlEndpoint.href);
    }

    try {
      // try to decoded the target url first in case it is encoded
      const decodedTargetUrl = decodeURIComponent(targetUrl);

      if (decodedTargetUrl !== targetUrl) {
        // if the decoded url is successful, set the search param
        crawlEndpoint.searchParams.set(
          'url',
          encodeURIComponent(decodedTargetUrl),
        );
      } else {
        // if the decoded url is not successful, set the original url
        crawlEndpoint.searchParams.set('url', encodeURIComponent(targetUrl));
      }

      return NextResponse.redirect(crawlEndpoint.href);
    } catch (error) {
      console.error('Error setting URL search params:', error);
      return supabaseResponse;
    }
  }

  return supabaseResponse;
};
