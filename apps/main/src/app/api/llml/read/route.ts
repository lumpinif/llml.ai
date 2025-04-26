import type { PLAN_LIMITS_PER_MIN } from '@/config/constans';
import { rateLimit } from '@/lib/rate-limit';
import type { ReadOptions, ReadResponse } from '@llml-browser/types';
import { readOptionsSchema } from '@llml-browser/types';
import type { RateLimitError } from '@llml/kv/types';
import { getUserProfile } from '@llml/supabase/queries';
import { headers } from 'next/headers';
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

  // --- Plan-based Rate Limiting ---
  let plan: keyof typeof PLAN_LIMITS_PER_MIN = 'free';
  let rateLimitKey: string | undefined;
  let userId: string | undefined;

  // Try to get logged-in user's plan from Supabase profile
  const profile = await getUserProfile();

  if (profile?.id) {
    plan = (profile.plan as keyof typeof PLAN_LIMITS_PER_MIN) ?? 'free';
    userId = profile.id;
    rateLimitKey = userId;
  } else {
    const headersList = await headers();
    const ip = headersList.get('x-real-ip') || '127.0.0.1';
    // fallback: use IP address for guests
    rateLimitKey = request.headers.get('x-forwarded-for') || ip;
    plan = 'guest';
  }

  // Apply plan-based rate limiting
  try {
    await rateLimit({
      identifier: rateLimitKey,
      actionType: 'readUrl',
      plan,
    });
  } catch (error) {
    // Check if it's a RateLimitError from our custom class using code property
    const isRateLimitError =
      error instanceof Error &&
      'code' in error &&
      (error as RateLimitError).code === 'RATE_LIMIT_EXCEEDED';

    // Get retry seconds if available
    const retryAfter = isRateLimitError
      ? String((error as RateLimitError).retryAfterSeconds || 60)
      : '60';

    // Include the error code if it's a RateLimitError
    const errorCode = isRateLimitError
      ? (error as RateLimitError).code
      : 'RATE_LIMIT_EXCEEDED';

    // Get the custom error message if available, otherwise use a default
    const errorMessage =
      error instanceof Error ? error.message : 'This URL may not be accessible';

    // Handle rate limit exceeded error
    return NextResponse.json(
      {
        success: false,
        targetUrl: url,
        error: errorMessage,
        code: errorCode,
      },
      {
        status: 429,
        headers: {
          'Retry-After': retryAfter,
          'Content-Type': 'application/json',
        },
      },
    );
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

  try {
    const validatedOptions = readOptionsSchema.parse(options);
    const data = await fetchReadData(validatedOptions);

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        targetUrl: url,
        error:
          error instanceof Error ? error.message : 'Invalid request parameters',
      },
      { status: 400 },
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
    const data = await fetchReadData(validatedOptions);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        targetUrl: '',
        error: error instanceof Error ? error.message : 'Invalid request body',
      },
      { status: 400 },
    );
  }
}
