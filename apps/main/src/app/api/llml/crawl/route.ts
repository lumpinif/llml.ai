import { schemas as crawlerSchemas } from '@/schema/crawler';
import type { CrawlResponse } from '@/types/crawler';
import { NextResponse } from 'next/server';
import { z } from 'zod';

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = crawlerSchemas.CrawlRequestBodySchema.parse(body);

    const response = await fetch('https://api.llml.ai/crawl', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(validatedData),
    });

    if (!response.ok) {
      throw new Error(`Crawl request failed: ${response.statusText}`);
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

    console.error('Crawl error:', error);
    return NextResponse.json(
      { error: 'Failed to process crawl request' },
      { status: 500 },
    );
  }
}
