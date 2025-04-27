export const Cookies = {
  PREFERRED_SIGNIN_PROVIDER: 'preferred-signin-provider',
  AUTH_OPT_IN_CARD_COOKIE_KEY: 'auth_opt-in-card-closed',
  CALL_TO_UPDATE_CARD_COOKIE_KEY: 'call_to_update-card-closed',
  COOKIE_EXPIRY_HOURS: 24,
  MIN_ARTIFACT_WIDTH: '50rem',
  MAX_ARTIFACT_WIDTH: '200rem',
  ARTIFACT_VISIBILITY_COOKIE_NAME: 'artifacts:state',
  ARTIFACT_WIDTH_COOKIE_NAME: 'artifacts:width',
  ARTIFACT_FULL_WINDOW_COOKIE_NAME: 'artifacts:fullwindow',
  ARTIFACT_PREVIOUS_WIDTH_COOKIE_NAME: 'artifacts:prevwidth',
  ARTIFACT_COOKIE_MAX_AGE: 60 * 60 * 24 * 7, // 7 days
  DEFAULT_ARTIFACT_WIDTH: '40rem',
  //KEEP MIGRATE OTHER CUSTOM COOKIE CONSTANTS HERE
};

export const PLAN_CONFIG = {
  guest: {
    //10 requests per minute (accounting for multiple API calls per user action)
    limitPerMin: 15,
    rateLimitMessage: 'Login for higher rate limits.',
  },
  free: {
    //15 requests per minute
    limitPerMin: 15,
    rateLimitMessage:
      'You have reached the Free plan limit of {limit} requests per minute. Consider upgrading to our Hobby plan for higher rate limits.',
  },
  hobby: {
    //100 requests per minute
    limitPerMin: 100,
    rateLimitMessage:
      'You have reached the Hobby plan limit of {limit} requests per minute. Consider upgrading to our Pro plan for higher rate limits.',
  },
  pro: {
    //500 requests per minute
    limitPerMin: 500,
    rateLimitMessage:
      "Whoa, chill out! You've reached the Pro plan limit of {limit} requests per minute.",
  },
} as const;

// Keep these for backward compatibility, but they reference the combined structure
export const PLAN_LIMITS_PER_MIN = {
  guest: PLAN_CONFIG.guest.limitPerMin,
  free: PLAN_CONFIG.free.limitPerMin,
  hobby: PLAN_CONFIG.hobby.limitPerMin,
  pro: PLAN_CONFIG.pro.limitPerMin,
} as const;

export const PLAN_RATE_LIMIT_MESSAGES = {
  guest: PLAN_CONFIG.guest.rateLimitMessage,
  free: PLAN_CONFIG.free.rateLimitMessage,
  hobby: PLAN_CONFIG.hobby.rateLimitMessage,
  pro: PLAN_CONFIG.pro.rateLimitMessage,
} as const;
