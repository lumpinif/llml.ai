import { Ratelimit } from '@upstash/ratelimit';
import type { Duration } from '@upstash/ratelimit';
import type { Redis } from '@upstash/redis';
import { createRedisClient } from './redis-client';
import type { ActionType, RateLimitProps, SlidingWindowConfig } from './types';
import { RateLimitError } from './types';

/**
 * RateLimiter class for managing rate limiting across different action types.
 * This class allows for dynamic rate limiting based on predefined or custom rules.
 */
export class RateLimiter {
  private redis: Redis;
  private rateLimiters: Map<string | undefined, Ratelimit>;
  private customRules: Map<string, SlidingWindowConfig>;

  /**
   * Creates a new RateLimiter instance.
   * @param customRules Optional custom rate limiting rules for specific action types.
   */
  constructor(customRules?: Record<string, SlidingWindowConfig>) {
    this.redis = createRedisClient();
    this.rateLimiters = new Map();
    this.customRules = new Map(Object.entries(customRules || {}));
  }

  private getRateLimit(actionType?: ActionType): SlidingWindowConfig {
    if (actionType && this.customRules.has(actionType)) {
      return this.customRules.get(actionType) as SlidingWindowConfig;
    }
    switch (actionType) {
      case 'sendEmail':
        return { limit: 2, duration: '30m' };
      case 'loginEmail':
        return { limit: 3, duration: '1h' };
      case 'resetUsage':
        return { limit: 5, duration: '1m' };
      case 'sendFeedback':
        return { limit: 5, duration: '10m' };
      default:
        return { limit: 1, duration: '10s' };
    }
  }

  private getDynamicRateLimiter(actionType?: ActionType): Ratelimit {
    if (!this.rateLimiters.has(actionType)) {
      const { limit, duration } = this.getRateLimit(actionType);
      const newLimiter = new Ratelimit({
        redis: this.redis,
        analytics: true,
        prefix: `ratelimit:${actionType ?? 'default'}`,
        limiter: Ratelimit.slidingWindow(limit, duration),
      });
      this.rateLimiters.set(actionType, newLimiter);
    }
    return this.rateLimiters.get(actionType) as Ratelimit;
  }

  /**
   * Applies rate limiting based on the action type and identifier.
   * @param actionType The type of action being rate limited (e.g., "sendEmail", "loginEmail").
   * @param identifier A unique identifier for the entity being rate limited (e.g., user ID, IP address).
   * @param limit Optional custom limit to override the default for this specific call.
   * @param window Optional custom time window to override the default for this specific call.
   * @param errorMessage Optional custom error message to display when rate limit is exceeded.
   * @returns A promise that resolves to the rate limiting result.
   * @throws RateLimitError if the rate limit is exceeded or if there's an error during the process.
   */
  async limit({
    actionType,
    identifier,
    limit,
    window,
    errorMessage,
  }: RateLimitProps) {
    try {
      let rateLimiter: Ratelimit;

      // If dynamic limit and window are provided, create a one-time limiter
      if (limit !== undefined && window !== undefined) {
        rateLimiter = new Ratelimit({
          redis: this.redis,
          analytics: true,
          prefix: `ratelimit:${actionType ?? 'default'}:dynamic`,
          limiter: Ratelimit.slidingWindow(limit, window as Duration),
        });
      } else {
        // Otherwise use the cached limiter with default rules
        rateLimiter = this.getDynamicRateLimiter(actionType);
      }

      const result = await rateLimiter.limit(identifier);

      if (!result.success) {
        const retryAfterSeconds = Math.ceil((result.reset - Date.now()) / 1000);
        const retryAfterMinutes = Math.floor(retryAfterSeconds / 60);
        const remainingSeconds = retryAfterSeconds % 60;

        const defaultRetryMessage = `Please try again in ${retryAfterMinutes} minutes and ${remainingSeconds} seconds.`;

        // Use custom error message if provided, otherwise use default with plan info
        const finalErrorMessage: string = errorMessage
          ? `${errorMessage} ${defaultRetryMessage}`
          : actionType === 'llml-read' && limit !== undefined
            ? `${defaultRetryMessage} Your current plan limit is ${limit} requests per minute.`
            : defaultRetryMessage;

        throw new RateLimitError(
          finalErrorMessage,
          retryAfterSeconds,
          actionType,
          limit,
        );
      }
      return result;
    } catch (error) {
      console.error('Rate limiting error:', error);
      throw error;
    }
  }

  /**
   * Sets a custom rate limiting rule for a specific action type.
   * @param actionType The action type to set the custom rule for.
   * @param config The configuration for the sliding window rate limit.
   */
  setCustomRule(actionType: string, config: SlidingWindowConfig): void {
    this.customRules.set(actionType, config);
    this.rateLimiters.delete(actionType);
  }
}
