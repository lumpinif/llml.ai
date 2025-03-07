import { crawlerSchemas } from '@/schema/llml-crawler';
import type { CrawlResponse } from '@llml/api-types';
import { getUserCached } from '@llml/supabase/queries';
import { NextResponse } from 'next/server';
import { z } from 'zod';

export async function POST(request: Request) {
  const {
    data: { user },
  } = await getUserCached();

  // if (!user || !user.id) {
  //   return new Response('You need to login to use llml.ai', { status: 401 });
  // }

  try {
    const body = await request.json();
    // const validatedData = crawlerSchemas.CrawlRequestBodySchema.parse(body);

    const response = await fetch('https://api.llml.ai/browse', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Browse request failed: ${response.statusText}`);
    }

    const data: CrawlResponse = await response.json();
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
