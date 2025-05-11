import type { Duration } from '@upstash/ratelimit';

export interface SlidingWindowConfig {
  limit: number;
  duration: Duration;
}

export interface RateLimitProps {
  actionType: ActionType;
  identifier: string;
  limit?: number;
  window?: Duration | string | number;
  errorMessage?: string;
}

export type ActionType =
  | 'sendEmail'
  | 'loginEmail'
  | 'shareLink'
  | 'updateUser'
  | 'ip-abuse'
  | 'ai-chat'
  | 'resetUsage'
  | 'llml-read'
  | 'llml-links'
  | 'sendFeedback';

/**
 * Custom error class for rate limiting errors
 * Extends the standard Error class with additional properties
 */
export class RateLimitError extends Error {
  /** The action type that was rate limited */
  actionType?: ActionType;

  /** The time in seconds until the rate limit resets */
  retryAfterSeconds: number;

  /** The current rate limit for the action */
  limit?: number;

  /** Flag to easily identify this as a rate limit error */
  isRateLimitError = true;

  /** Standardized error code for rate limiting errors */
  code = 'RATE_LIMIT_ERROR';

  /**
   * Creates a new RateLimitError
   * @param message The error message
   * @param retryAfterSeconds Time in seconds until the rate limit resets
   * @param actionType The action type that was rate limited
   * @param limit The current rate limit for the action
   */
  constructor(
    message: string,
    retryAfterSeconds: number,
    actionType?: ActionType,
    limit?: number,
  ) {
    super(message);
    this.name = 'RateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
    this.actionType = actionType;
    this.limit = limit;

    // This is needed because TypeScript's Error class handling
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}
