import { PLAN_LIMITS_PER_MIN } from '@/config/constans';
import { RateLimiter } from '@llml/kv';
import type { RateLimitProps } from '@llml/kv/types';
import { headers } from 'next/headers';

const rateLimiter = new RateLimiter();

export interface PlanBasedRateLimitProps
  extends Omit<RateLimitProps, 'limit' | 'window'> {
  plan?: keyof typeof PLAN_LIMITS_PER_MIN;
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

  // Only apply plan-specific limits for readUrl action
  let limit: number | undefined;
  let window: string | undefined;

  if (actionType === 'readUrl') {
    limit = PLAN_LIMITS_PER_MIN[plan] ?? PLAN_LIMITS_PER_MIN.guest;
    window = '1m';
  }

  await rateLimiter.limit({
    actionType,
    identifier: identifier ?? ip,
    limit,
    window,
  });

  return;
}
