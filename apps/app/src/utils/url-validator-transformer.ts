import { z } from 'zod';

const HTTP_PROTOCOL = 'http://' as const;
const HTTPS_PROTOCOL = 'https://' as const;

const baseUrlSchema = z
  .string()
  .trim()
  .transform((url) => {
    try {
      const decodedUrl = decodeURIComponent(url);
      return decodedUrl !== url ? decodedUrl : url;
    } catch (error) {
      console.error('Failed to decode URL:', error);
      return url;
    }
  });

// Schema that ensures HTTPS protocol
export const urlSchema = baseUrlSchema
  .transform((url) => {
    if (url.startsWith(HTTP_PROTOCOL)) {
      // Convert http:// to https:// by replacing the protocol
      return `${HTTPS_PROTOCOL}${url.slice(HTTP_PROTOCOL.length)}`;
    }
    if (!url.startsWith(HTTPS_PROTOCOL)) {
      // Add https:// if no protocol exists
      return `${HTTPS_PROTOCOL}${url}`;
    }
    return url;
  })
  .pipe(z.string().url('Invalid URL format'));

// Schema that validates full URL
export const urlWithProtocolSchema = baseUrlSchema
  .pipe(z.string().url('Invalid URL format'))
  .transform((url) => {
    try {
      new URL(url);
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

export function validateAndTransformUrl(
  input: string | null | undefined,
): UrlValidationResult {
  // Allow empty URLs
  if (!input?.trim()) {
    return {
      success: true,
      data: '',
    };
  }

  try {
    const validUrl = urlSchema.parse(input);
    // Return the validated URL properly encoded for use in search params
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

export function validateUrlWithProtocol(
  input: string | null | undefined,
): UrlValidationResult {
  // Allow empty URLs
  if (!input?.trim()) {
    return {
      success: true,
      data: '',
    };
  }

  try {
    const validUrl = urlWithProtocolSchema.parse(input);
    // Return the validated URL properly encoded for use in search params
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
