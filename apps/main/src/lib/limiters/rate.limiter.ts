import {
  Cookies,
  IP_ABUSE,
  PLAN_CONFIG,
  type PLAN_LIMITS_PER_MIN,
} from '@/config';
import { RateLimiter } from '@llml/kv';
import type { RateLimitError, RateLimitProps } from '@llml/kv/types';
import { getUserProfile } from '@llml/supabase/queries';
import { headers } from 'next/headers';
import { type NextRequest, NextResponse } from 'next/server';
import { isRateLimitError } from '../errors';

const rateLimiter = new RateLimiter();

//TODO: CONSIDER APPLY RATE LIMITING TO BROWSER.ART.SERVER and chat api route.ts

export interface PlanBasedRateLimitProps
  extends Omit<RateLimitProps, 'limit' | 'window' | 'errorMessage'> {
  plan?: keyof typeof PLAN_CONFIG;
}

/**
 * Apply rate limiting based on the user's plan and action type
 * @param props Rate limiting properties including actionType, identifier, and optional plan
 * @throws Error if rate limit is exceeded
 */
export async function rateLimit({
  actionType,
  identifier,
  plan = 'guest',
}: PlanBasedRateLimitProps): Promise<void> {
  const headersList = await headers();
  const ip = headersList.get('x-real-ip') || '127.0.0.1';

  // Only apply plan-specific limits for llml-read and llml-links actions
  let limit: number | undefined;
  let window: string | undefined;
  let errorMessage: string | undefined;

  if (actionType === 'llml-read' || actionType === 'llml-links') {
    const planConfig = PLAN_CONFIG[plan] ?? PLAN_CONFIG.guest;
    limit = planConfig.limit_per_min;
    window = '1m';

    // Get plan-specific error message
    errorMessage = planConfig.rate_limit_message.replace(
      '{limit}',
      String(limit),
    );
  }

  if (actionType === 'ai-chat') {
    const planConfig = PLAN_CONFIG[plan] ?? PLAN_CONFIG.guest;
    limit = planConfig.chat_per_min;
    window = '1m';

    // Get plan-specific error message
    errorMessage = planConfig.rate_limit_message.replace(
      '{limit}',
      String(limit),
    );
  }

  await rateLimiter.limit({
    actionType,
    identifier: identifier ?? ip,
    limit,
    window,
    errorMessage,
  });

  return;
}

/**
 * Apply rate limiting and handle rate limit errors for any API route
 * @param request The NextRequest object
 * @param targetUrl The URL being requested (for error reporting)
 * @param actionType The type of action being rate limited
 * @returns NextResponse with rate limit error or null if rate limit not exceeded
 */
export async function planBasedRateLimit<T>(
  request: NextRequest,
  targetUrl: string,
  actionType: RateLimitProps['actionType'],
  shouldReturnResponse = true,
): Promise<NextResponse<T> | null> {
  // --- Plan-based Rate Limiting ---
  let plan: keyof typeof PLAN_LIMITS_PER_MIN = 'guest';
  let rateLimitKey: string | undefined;
  let userId: string | undefined;

  // Try to get logged-in user's plan from Supabase profile
  const profile = await getUserProfile();

  if (profile?.id) {
    plan = (profile.plan as keyof typeof PLAN_LIMITS_PER_MIN) ?? 'free';
    userId = profile.id;
    rateLimitKey = userId;
  } else {
    // --- GUEST LOGIC ---
    // 1. Use guest_id from cookies as the main rate limit key
    const guestId = request.cookies.get('guest_id')?.value;
    if (!guestId) {
      throw new Error('[RateLimit] Guest ID not found');
    }
    rateLimitKey = guestId;
    plan = 'guest';

    // 2. also check IP-based rate limit for abuse prevention (Optionally)
    const headersList = await headers();
    const ip =
      headersList.get('x-real-ip') ||
      request.headers.get('x-forwarded-for') ||
      '127.0.0.1';
    await rateLimiter.limit({
      identifier: `guest:${ip}`,
      actionType,
      limit: IP_ABUSE.guest.limit,
      window: IP_ABUSE.guest.window,
      errorMessage: IP_ABUSE.guest.errorMessage,
    });
  }

  // Apply plan-based rate limiting
  try {
    await rateLimit({
      identifier: rateLimitKey,
      actionType,
      plan,
    });

    // Rate limit not exceeded, return null
    return null;
  } catch (error) {
    if (error instanceof Error) {
      // Check if it's a RateLimitError from our custom class using code property

      const rateLimitError = isRateLimitError(error);

      // Get retry seconds if available
      const retryAfter = rateLimitError
        ? String((error as RateLimitError).retryAfterSeconds || 60)
        : '60';

      // Include the error code if it's a RateLimitError
      const errorCode = rateLimitError
        ? (error as RateLimitError).code
        : Cookies.RATE_LIMIT_ERROR;

      // Get the custom error message if available, otherwise use a default
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'This URL may not be accessible';

      // Create a generic error response that matches the ApiErrorResponse interface
      // Use type assertion with unknown first to avoid TypeScript errors
      const errorResponse = {
        success: false,
        targetUrl,
        error: errorMessage,
        code: errorCode,
      } as unknown as T;

      if (!shouldReturnResponse) {
        throw error;
      }

      // Handle rate limit exceeded error
      return NextResponse.json(errorResponse, {
        status: 429,
        headers: {
          'Retry-After': retryAfter,
          'Content-Type': 'application/json',
        },
      });
    }
    throw error;
  }
}
