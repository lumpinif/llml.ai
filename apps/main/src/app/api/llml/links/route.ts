import { planBasedRateLimit } from '@/lib/limiters/rate.limiter';
import {
  type LinksPostErrorResponse,
  type LinksPostResponse,
  linksOptionsSchema,
} from '@llml-browser/types';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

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
    const validatedData = linksOptionsSchema.parse(body);

    // Forward the request to the Cloudflare backend
    const response = await fetch('https://api.llml.ai/links', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(validatedData),
    });

    if (!response.ok) {
      throw new Error(`Links POST request failed: ${response.statusText}`);
    }

    const data: LinksPostResponse = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    // Store body in a variable to avoid scope issues
    let requestBody: { url?: string; [key: string]: unknown };
    try {
      requestBody = await request.clone().json();
    } catch {
      requestBody = { url: '' };
    }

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
        timestamp: new Date().toISOString(),
      } as LinksPostErrorResponse,
      { status: 500 },
    );
  }
}
