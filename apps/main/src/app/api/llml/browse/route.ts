import { LLML_API_URL } from '@/config/site';
import type { BrowseResponse } from '@llml-browser/types';
import { getUserCached } from '@llml/supabase/queries';
import { NextResponse } from 'next/server';
import { z } from 'zod';

export async function POST(request: Request) {
  const {
    data: { user },
  } = await getUserCached();

  // if (!user || !user.id) {
  //   return new Response('You need to login to use llml', { status: 401 });
  // }

  try {
    const body = await request.json();
    // const validatedData = crawlerSchemas.CrawlRequestBodySchema.parse(body);

    const response = await fetch(`${LLML_API_URL}/browse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Browse request failed: ${response.statusText}`);
    }

    const data = (await response.json()) as BrowseResponse;
    return NextResponse.json(data, { status: 200 });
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

    console.error('Browse error:', error);
    return NextResponse.json(
      { error: 'Failed to process Browse request' },
      { status: 500 },
    );
  }
}
