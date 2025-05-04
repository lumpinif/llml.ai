import { Cookies } from '@/config';
import { UsageLimitError } from '@/lib/errors';
import { planBasedRateLimit } from '@/lib/limiters/rate.limiter';
import {
  checkLLMLUsage,
  incrementLLMLUsage,
} from '@/lib/limiters/usage.limiter';
import type {
  ReadErrorResponse,
  ReadOptions,
  ReadResponse,
} from '@llml-browser/types';
import { readOptionsSchema } from '@llml-browser/types';
import { getUserCached } from '@llml/supabase/queries';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

// DEV: http://127.0.0.1:8787 || https://api.llml.ai

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.llml.ai';

/**
 * Fetches data from the read endpoint
 * @param options The options for the read operation
 * @returns The response from the read endpoint
 */
async function fetchReadData(options: ReadOptions): Promise<ReadResponse> {
  const response = await fetch(`${API_BASE_URL}/read`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(options),
  });

  const data = (await response.json()) as ReadResponse;
  if (data && typeof data === 'object' && !data.success) {
    throw new Error(data.error);
  }

  return data;
}

async function checkLLMLReadUsage() {
  try {
    // get user
    const {
      data: { user: authUser },
    } = await getUserCached();

    // Check if we have a user ID or need to use guest ID
    let userId: string;
    let isGuest = false;

    if (authUser?.id) {
      // Authenticated user
      userId = authUser.id;
    } else {
      // Guest user - get guest ID from cookies
      isGuest = true;
      const cookieStore = await cookies();
      const guestId = cookieStore.get('guest_id')?.value;

      if (!guestId) {
        return {
          userId: undefined,
          isGuest,
          error: 'Guest ID not found',
          success: false,
        };
      }

      userId = guestId;
    }

    // check llml-read usage
    if (isGuest) {
      await checkLLMLUsage({
        llmlType: 'llml-read',
        isGuest: true,
        guest_id: userId,
      });
    } else {
      await checkLLMLUsage({
        llmlType: 'llml-read',
        isGuest: false,
        user_id: userId,
      });
    }

    return { userId, isGuest, success: true };
  } catch (error) {
    return {
      userId: undefined,
      isGuest: false,
      error:
        error instanceof Error ? error.message : 'Check llml read usage failed',
      success: false,
    };
  }
}

/**
 * GET handler for the read endpoint
 * Compatible with useSWR for client-side data fetching
 */
export async function GET(
  request: NextRequest,
): Promise<NextResponse<ReadResponse>> {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json(
      {
        success: false,
        targetUrl: '',
        error: 'URL parameter is required',
      },
      { status: 400 },
    );
  }

  try {
    // check llml usage
    const { userId, isGuest, success, error } = await checkLLMLReadUsage();
    if (!success) {
      return NextResponse.json(
        {
          success: false,
          targetUrl: url,
          error: error || 'Check llml read usage failed',
          code: Cookies.USAGE_LIMIT_ERROR,
        },
        { status: 401 },
      );
    }

    // Apply rate limiting using the generic function with ReadResponse
    const rateLimitResponse = await planBasedRateLimit<ReadErrorResponse>(
      request,
      url,
      'llml-read',
    );
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Parse other optional parameters
    const metadata = searchParams.get('metadata') !== 'false';
    const markdown = searchParams.get('markdown') !== 'false';
    const cleanedHtml = searchParams.get('cleanedHtml') !== 'false';
    const robots = searchParams.get('robots') === 'true';

    // Construct options object
    const options: ReadOptions = {
      url,
      metadata,
      markdown,
      cleanedHtml,
      robots,
    };

    const validatedOptions = readOptionsSchema.parse(options);
    const data = await fetchReadData(validatedOptions);

    // increment usage for user or guest
    if (isGuest && userId) {
      await incrementLLMLUsage({
        llmlType: 'llml-read',
        isGuest: true,
        guest_id: userId,
        logPrefix: 'guest incrementLLMLUsage',
      });
    } else if (userId) {
      await incrementLLMLUsage({
        llmlType: 'llml-read',
        isGuest: false,
        user_id: userId,
        logPrefix: 'auth incrementLLMLUsage',
      });
    }

    return NextResponse.json(data);
  } catch (error) {
    // Check if it's a UsageLimitError and preserve the error code
    const errorCode = error instanceof UsageLimitError ? error.code : undefined;

    return NextResponse.json(
      {
        success: false,
        targetUrl: url,
        error:
          error instanceof Error ? error.message : 'Invalid request parameters',
        code: errorCode,
      },
      { status: errorCode ? 429 : 400 },
    );
  }
}

/**
 * POST handler for the read endpoint
 * Accepts a JSON body with ReadOptions
 */
export async function POST(
  request: NextRequest,
): Promise<NextResponse<ReadResponse>> {
  try {
    const body = await request.json();
    const validatedOptions = readOptionsSchema.parse(body);

    // check llml usage
    const { userId, isGuest, success } = await checkLLMLReadUsage();
    if (!success) {
      return NextResponse.json(
        {
          success: false,
          targetUrl: validatedOptions.url,
          error: 'POST User ID not found!',
          code: Cookies.USAGE_LIMIT_ERROR,
        },
        { status: 401 },
      );
    }

    // Apply rate limiting using the generic function with ReadResponse
    const rateLimitResponse = await planBasedRateLimit<ReadErrorResponse>(
      request,
      validatedOptions.url,
      'llml-read',
    );
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const data = await fetchReadData(validatedOptions);

    // increment usage for user or guest
    if (isGuest && userId) {
      await incrementLLMLUsage({
        llmlType: 'llml-read',
        isGuest: true,
        guest_id: userId,
        logPrefix: 'guest incrementLLMLUsage',
      });
    } else if (userId) {
      await incrementLLMLUsage({
        llmlType: 'llml-read',
        isGuest: false,
        user_id: userId,
        logPrefix: 'auth incrementLLMLUsage',
      });
    }

    return NextResponse.json(data);
  } catch (error) {
    // Try to extract the URL from the request body if possible
    let requestUrl = '';
    try {
      const requestBody = await request.clone().json();
      requestUrl = requestBody?.url || '';
    } catch {
      // If we can't parse the body, use an empty string
    }

    // Check if it's a UsageLimitError and preserve the error code
    const errorCode = error instanceof UsageLimitError ? error.code : undefined;

    return NextResponse.json(
      {
        success: false,
        targetUrl: requestUrl,
        error: error instanceof Error ? error.message : 'Invalid request body',
        code: errorCode,
      },
      { status: 429 },
    );
  }
}
