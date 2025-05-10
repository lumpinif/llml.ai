import { Cookies } from '@/config';
import { UsageLimitError } from '@/lib/errors';
import { planBasedRateLimit } from '@/lib/limiters/rate.limiter';
import {
  checkLLMLUsage,
  incrementLLMLUsage,
} from '@/lib/limiters/usage.limiter';
import { llmlFetcher } from '@/utils/fetcher';
import {
  type LinksPostErrorResponse,
  type LinksPostResponse,
  linksOptionsSchema,
} from '@llml-browser/types';
import { getUserCached } from '@llml/supabase/queries';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

async function checkLLMLLinksUsage() {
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
          success: false,
          error: 'Guest ID not found',
        };
      }

      userId = guestId;
    }

    // check llml-links usage
    if (isGuest) {
      await checkLLMLUsage({
        llmlType: 'llml-links',
        isGuest: true,
        guest_id: userId,
      });
    } else {
      await checkLLMLUsage({
        llmlType: 'llml-links',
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
        error instanceof Error
          ? error.message
          : 'Check llml links usage failed',
      success: false,
    };
  }
}

/**
 * POST handler for the links endpoint
 * Implements rate limiting and forwards requests to the Cloudflare backend
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const url = body.url;

    if (!url) {
      return NextResponse.json(
        {
          success: false,
          targetUrl: '',
          error: 'URL parameter is required',
          timestamp: new Date().toISOString(),
        } as LinksPostErrorResponse,
        { status: 400 },
      );
    }

    // check llml usage
    const { userId, isGuest, success, error } = await checkLLMLLinksUsage();
    if (!success) {
      return NextResponse.json(
        {
          success: false,
          targetUrl: url,
          error: error || 'Check llml links usage failed',
          code: Cookies.USAGE_LIMIT_ERROR,
        },
        { status: 401 },
      );
    }

    // Apply rate limiting using the generic function
    const rateLimitResponse = await planBasedRateLimit<LinksPostErrorResponse>(
      request,
      url,
      'llml-links',
    );
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Validate the request body using the schema
    const validatedOptions = linksOptionsSchema.parse(body);
    // Forward the request to the Cloudflare backend
    const linksPostResponse = await llmlFetcher<LinksPostResponse>({
      endpoint: 'links',
      linksOptions: validatedOptions,
    });

    const shouldIncrUsage =
      linksPostResponse.success && linksPostResponse.cached === false;

    // increment usage for user or guest if not cached and success
    if (shouldIncrUsage) {
      // increment usage for user or guest
      if (isGuest && userId) {
        await incrementLLMLUsage({
          llmlType: 'llml-links',
          isGuest: true,
          guest_id: userId,
          logPrefix: 'guest incrementLLMLUsage',
        });
      } else if (userId) {
        await incrementLLMLUsage({
          llmlType: 'llml-links',
          isGuest: false,
          user_id: userId,
          logPrefix: 'auth incrementLLMLUsage',
        });
      }
    }

    return NextResponse.json(linksPostResponse);
  } catch (error) {
    // Store body in a variable to avoid scope issues
    let requestBody: { url?: string; [key: string]: unknown };
    try {
      requestBody = await request.clone().json();
    } catch {
      requestBody = { url: '' };
    }

    // Check if it's a UsageLimitError
    const errorCode = error instanceof UsageLimitError ? error.code : undefined;
    const statusCode =
      error instanceof UsageLimitError
        ? 429
        : error instanceof z.ZodError
          ? 400
          : 500;

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          targetUrl: requestBody?.url || '',
          error: 'Invalid request data',
          details: error.errors.map((err) => ({
            path: err.path.join('.'),
            message: err.message,
          })),
          timestamp: new Date().toISOString(),
        } as LinksPostErrorResponse,
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        targetUrl: requestBody?.url || '',
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        code: errorCode,
        timestamp: new Date().toISOString(),
      } as LinksPostErrorResponse,
      { status: statusCode },
    );
  }
}
