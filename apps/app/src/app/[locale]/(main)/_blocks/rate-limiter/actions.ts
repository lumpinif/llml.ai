'use server';

import { catchError } from '@/lib/errors';
import { rateLimit } from '@/lib/rate-limit';
import { headers } from 'next/headers';

export async function checkRateLimit() {
  try {
    const headersList = await headers();
    const ip = headersList.get('x-real-ip') || '127.0.0.1';

    await rateLimit({
      actionType: 'testRateLimiter',
      identifier: ip,
    });

    return {
      data: null,
      error: null,
    };
  } catch (error) {
    return catchError(error);
  }
}
