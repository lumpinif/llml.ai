import type { BrowserStatus } from '@/types/obj-status';
import { unstable_cache } from 'next/cache';
import { NextResponse } from 'next/server';

/**
 * GET /api/llml/status
 * Proxy endpoint to check backend crawler status
 */
export async function GET(): Promise<NextResponse<BrowserStatus[]>> {
  const getCachedStatus = unstable_cache(
    async () => {
      const response = await fetch('https://api.llml.ai/status', {
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Backend responded with status: ${response.status}`);
      }

      return response.json();
    },
    ['browser-status'],
    {
      revalidate: 5,
      tags: ['browser-status'],
    },
  );

  try {
    const data = await getCachedStatus();

    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=5, stale-while-revalidate=10',
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Failed to fetch crawler status:', error);
    return NextResponse.json([], {
      status: 500,
      headers: {
        'Cache-Control': 'no-store, must-revalidate',
        'Content-Type': 'application/json',
      },
    });
  }
}
