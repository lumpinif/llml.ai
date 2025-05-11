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
  USAGE_LIMIT_ERROR: 'USAGE_LIMIT_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
  FILE_UPLOAD_LIMIT_ERROR: 'FILE_UPLOAD_LIMIT_ERROR',
};

export const IP_ABUSE = {
  guest: {
    limit: 1000,
    window: '1h',
    errorMessage: 'IP-Abuse limit exceeded.',
  },
};

export const PLAN_CONFIG = {
  guest: {
    chat_per_min: 5,
    //5 requests per minute ( 2 extra for accounting for multiple API calls per user action)
    limit_per_min: 7,
    rate_limit_message: 'Login for 3x higher rate limits.',
    // daily chat limits
    daily_message_limit: 10,
    daily_pro_model_message_limit: 0,
    daily_file_upload_limit: 0,
    // monthly llml limits
    monthly_llml_links_limit: 10,
    monthly_llml_read_limit: 10,
  },
  free: {
    chat_per_min: 10,
    //15 requests per minute
    limit_per_min: 15,
    rate_limit_message:
      'You have reached the Free plan limit of {limit} requests per minute. Consider upgrading to our Hobby plan for higher rate limits.',
    // daily chat limits
    daily_message_limit: 100,
    daily_pro_model_message_limit: 0,
    daily_file_upload_limit: 5,
    // monthly llml limits
    monthly_llml_links_limit: 100,
    monthly_llml_read_limit: 100,
  },
  hobby: {
    chat_per_min: 10,
    //100 requests per minute
    limit_per_min: 100,
    rate_limit_message:
      'You have reached the Hobby plan limit of {limit} requests per minute. Consider upgrading to our Pro plan for higher rate limits.',
    // daily chat limits
    daily_message_limit: 500,
    daily_pro_model_message_limit: 15,
    daily_file_upload_limit: 10,
    // monthly llml limits
    monthly_llml_links_limit: 500,
    monthly_llml_read_limit: 500,
  },
  // 3x the hobby plan
  pro: {
    chat_per_min: 10,
    //500 requests per minute
    limit_per_min: 500,
    rate_limit_message:
      "Whoa, chill out! You've reached the Pro plan limit of {limit} requests per minute.",
    // daily chat limits
    daily_message_limit: 1500,
    daily_pro_model_message_limit: 45,
    daily_file_upload_limit: 30,
    // monthly llml limits
    monthly_llml_links_limit: 1500,
    monthly_llml_read_limit: 1500,
  },
} as const;

// Plan based rate limits
export const PLAN_LIMITS_PER_MIN = {
  guest: PLAN_CONFIG.guest.limit_per_min,
  free: PLAN_CONFIG.free.limit_per_min,
  hobby: PLAN_CONFIG.hobby.limit_per_min,
  pro: PLAN_CONFIG.pro.limit_per_min,
} as const;

export const PLAN_RATE_LIMIT_MESSAGES = {
  guest: PLAN_CONFIG.guest.rate_limit_message,
  free: PLAN_CONFIG.free.rate_limit_message,
  hobby: PLAN_CONFIG.hobby.rate_limit_message,
  pro: PLAN_CONFIG.pro.rate_limit_message,
} as const;

// Plan based Usage limits
export const DAILY_MESSAGE_LIMIT = {
  guest: PLAN_CONFIG.guest.daily_message_limit,
  free: PLAN_CONFIG.free.daily_message_limit,
  hobby: PLAN_CONFIG.hobby.daily_message_limit,
  pro: PLAN_CONFIG.pro.daily_message_limit,
} as const;

export const DAILY_PRO_MODEL_MESSAGE_LIMIT = {
  guest: PLAN_CONFIG.guest.daily_pro_model_message_limit,
  free: PLAN_CONFIG.free.daily_pro_model_message_limit,
  hobby: PLAN_CONFIG.hobby.daily_pro_model_message_limit,
  pro: PLAN_CONFIG.pro.daily_pro_model_message_limit,
} as const;

export const DAILY_FILE_UPLOAD_LIMIT = {
  guest: PLAN_CONFIG.guest.daily_file_upload_limit,
  free: PLAN_CONFIG.free.daily_file_upload_limit,
  hobby: PLAN_CONFIG.hobby.daily_file_upload_limit,
  pro: PLAN_CONFIG.pro.daily_file_upload_limit,
} as const;

export const MONTHLY_LLML_LINKS_LIMIT = {
  guest: PLAN_CONFIG.guest.monthly_llml_links_limit,
  free: PLAN_CONFIG.free.monthly_llml_links_limit,
  hobby: PLAN_CONFIG.hobby.monthly_llml_links_limit,
  pro: PLAN_CONFIG.pro.monthly_llml_links_limit,
} as const;

export const MONTHLY_LLML_READ_LIMIT = {
  guest: PLAN_CONFIG.guest.monthly_llml_read_limit,
  free: PLAN_CONFIG.free.monthly_llml_read_limit,
  hobby: PLAN_CONFIG.hobby.monthly_llml_read_limit,
  pro: PLAN_CONFIG.pro.monthly_llml_read_limit,
} as const;

// Chat config
export const CHAT_CONFIG = {
  MESSAGE_MAX_LENGTH: 4000,
  REMAINING_QUERY_ALERT_THRESHOLD: 3,
} as const;

// Attachment config
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'application/json',
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];
