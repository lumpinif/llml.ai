import { PLAN_CONFIG } from '@/config/constans';
import { RateLimiter } from '@llml/kv';
import type { RateLimitProps } from '@llml/kv/types';
import { headers } from 'next/headers';

const rateLimiter = new RateLimiter();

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

  // Only apply plan-specific limits for readUrl action
  let limit: number | undefined;
  let window: string | undefined;
  let errorMessage: string | undefined;

  if (actionType === 'readUrl') {
    const planConfig = PLAN_CONFIG[plan] ?? PLAN_CONFIG.guest;
    limit = planConfig.limitPerMin;
    window = '1m';

    // Get plan-specific error message
    errorMessage = planConfig.rateLimitMessage.replace(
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
