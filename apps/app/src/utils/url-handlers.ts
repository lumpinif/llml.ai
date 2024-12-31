import type { LocaleEnum } from '@/middleware';
import { VALID_LOCALES } from '@/middleware';

export function extractUrlAndLocale(pathname: string): {
  url: string | null;
  locale: LocaleEnum;
} {
  const segments = pathname.split('/').filter(Boolean);

  const locale: LocaleEnum | undefined = segments[0] as LocaleEnum;

  // Get the URL parts and join them
  const urlParts =
    locale && VALID_LOCALES.includes(locale) ? segments.slice(1) : segments;

  // Join all parts and clean any protocol, including normalized ones
  const joined = urlParts.join('/');

  // Keep the query parameters intact
  const fullUrl = joined || null;

  return {
    locale: locale && VALID_LOCALES.includes(locale) ? locale : 'en',
    url: fullUrl,
  };
}

export function encodeUrlSegment(url: string): string | undefined {
  // Split URL into path and query
  const [path, query] = url.split('?');

  // Encode only the path part
  const encodedPath = path?.replace(/\//g, '%2F');

  // Return the encoded path with query parameters if they exist
  const result = query ? `${encodedPath}?${query}` : encodedPath;
  return result;
}
