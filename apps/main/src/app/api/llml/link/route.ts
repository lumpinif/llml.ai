import { type LinkPostResponse, linkOptionsSchema } from '@llml-browser/types';
// import { getUserCached } from '@llml/supabase/queries';
import { NextResponse } from 'next/server';
import { z } from 'zod';
/**
 * POST handler for the map endpoint
 * Forwards requests to the Cloudflare backend
 */
export async function POST(request: Request) {
  //   const {
  //     data: { user },
  //   } = await getUserCached();

  // Uncomment if authentication is required
  // if (!user || !user.id) {
  //   return new Response('You need to login to use llml.ai', { status: 401 });
  // }

  try {
    const body = await request.json();

    // Validate the request body using the schema
    const validatedData = linkOptionsSchema.parse(body);

    // Forward the request to the Cloudflare backend
    const response = await fetch('https://api.llml.ai/link', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(validatedData),
    });

    if (!response.ok) {
      throw new Error(`Link request failed: ${response.statusText}`);
    }

    const data: LinkPostResponse = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: 'Invalid request data',
          details: error.errors.map((err) => ({
            path: err.path.join('.'),
            message: err.message,
          })),
        },
        { status: 400 },
      );
    }

    console.error('Link error:', error);
    return NextResponse.json(
      { error: 'Failed to process Link request' },
      { status: 500 },
    );
  }
}
