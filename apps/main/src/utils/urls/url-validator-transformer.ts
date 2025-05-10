import { z } from 'zod';

const HTTP_PROTOCOL = 'http://' as const;
const HTTPS_PROTOCOL = 'https://' as const;

/**
 * Base schema for URL validation that handles URL decoding
 * Example: "example.com%2Fsearch" -> "example.com/search"
 */
const baseUrlSchema = z
  .string()
  .trim()
  .transform((url) => {
    try {
      // Handle potential double-encoding
      let decodedUrl = url;
      while (decodedUrl !== decodeURIComponent(decodedUrl)) {
        decodedUrl = decodeURIComponent(decodedUrl);
      }
      return decodedUrl;
    } catch (error) {
      console.error('Failed to decode URL:', error);
      return url;
    }
  });

/**
 * Schema that ensures HTTPS protocol
 * Example: "http://example.com" -> "https://example.com"
 */
export const urlSchema = baseUrlSchema
  .transform((url) => {
    if (url.startsWith(HTTP_PROTOCOL)) {
      return `${HTTPS_PROTOCOL}${url.slice(HTTP_PROTOCOL.length)}`;
    }
    if (!url.startsWith(HTTPS_PROTOCOL)) {
      // Add https:// if no protocol exists
      return `${HTTPS_PROTOCOL}${url}`;
    }
    return url;
  })
  .pipe(z.string().url('Invalid URL format'));

/**
 * Schema that validates full URL with protocol
 * Example: "https://example.com/search?q=test" -> valid
 * Example: "ftp://example.com" -> invalid
 */
export const urlWithProtocolSchema = baseUrlSchema
  .refine(
    (url) => url.startsWith(HTTP_PROTOCOL) || url.startsWith(HTTPS_PROTOCOL),
    'URL must start with http:// or https://',
  )
  .pipe(z.string().url('Invalid URL format'))
  .transform((url) => {
    try {
      const parsedUrl = new URL(url);
      // Additional validation for URL components
      if (!parsedUrl.hostname) {
        throw new Error('Invalid hostname');
      }
      return url;
    } catch {
      throw new Error('Invalid URL format');
    }
  });

export interface UrlValidationResult {
  readonly success: boolean;
  readonly data?: string;
  readonly error?: string;
}

/**
 * Validates and transforms a URL to ensure HTTPS protocol
 * @param input URL string to validate
 * @param removeFragment Whether to remove the fragment part of the URL
 * @returns UrlValidationResult with transformed URL or error
 */
export function validateAndTransformUrl(
  input: string | null | undefined,
  removeFragment = false,
): UrlValidationResult {
  if (!input?.trim()) {
    return {
      success: false,
      error: 'Empty URL',
    };
  }

  try {
    const validUrl = urlSchema.parse(input);

    if (removeFragment) {
      const url = new URL(validUrl);
      url.hash = '';
      return {
        success: true,
        data: url.toString(),
      };
    }

    return {
      success: true,
      data: validUrl,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors[0]?.message ?? 'Invalid URL format',
      };
    }
    return {
      success: false,
      error: 'Invalid URL',
    };
  }
}

/**
 * Validates a URL with protocol, ensuring it's a valid HTTP(S) URL
 * @param input URL string to validate
 * @returns UrlValidationResult with validated URL or error
 */
export function validateUrlWithProtocol(
  input: string | null | undefined,
): UrlValidationResult {
  if (!input?.trim()) {
    return {
      success: false,
      error: 'Empty URL',
    };
  }

  try {
    const validUrl = urlWithProtocolSchema.parse(input);
    return {
      success: true,
      data: validUrl,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors[0]?.message ?? 'Invalid URL format',
      };
    }
    return {
      success: false,
      error: 'Invalid URL',
    };
  }
}
