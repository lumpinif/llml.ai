// import { setupAnalytics } from '@llml/analytics/server';
import { RateLimiter } from '@llml/kv'; // Import the new RateLimiter
import type { ActionType, SlidingWindowConfig } from '@llml/kv/types';
import { logger } from '@llml/logger';
import { getUserCached } from '@llml/supabase/queries';
import { supabaseServerClient } from '@llml/supabase/server';
import {
  DEFAULT_SERVER_ERROR_MESSAGE,
  createSafeActionClient,
} from 'next-safe-action';
import { headers } from 'next/headers';
import { z } from 'zod';

class ActionError extends Error {}

const handleServerError = (e: Error) => {
  console.error('Action error:', e.message);

  if (e instanceof ActionError) {
    return e.message;
  }

  return DEFAULT_SERVER_ERROR_MESSAGE;
};

export const actionClient = createSafeActionClient({
  handleServerError,
});

export const actionClientWithMeta = createSafeActionClient({
  handleServerError,
  defineMetadataSchema() {
    return z.object({
      name: z.string(),
      track: z
        .object({
          event: z.string(),
          channel: z.string(),
        })
        .optional(),
    });
  },
  // Define logging middleware.
}).use(async ({ next, clientInput, metadata }) => {
  const startTime = performance.now();

  // Here we await the action execution.
  const result = await next({ ctx: {} });

  const endTime = performance.now();

  if (process.env.NODE_ENV === 'development') {
    logger.info(`Input -> ${JSON.stringify(clientInput)}`);
    logger.info(`Result -> ${JSON.stringify(result.data)}`);
    logger.info(`Metadata -> ${JSON.stringify(metadata)}`);
    console.log('Action execution took', endTime - startTime, 'ms');

    // And then return the result of the awaited action.
    return result;
  }

  return result;
});

// Create a new instance of RateLimiter
const rateLimiter = new RateLimiter();

// Define custom rules only for new action types
const customRules: Record<string, SlidingWindowConfig> = {
  'share-link': { limit: 5, duration: '3m' },
  'update-user': { limit: 15, duration: '1h' },
};

// Set custom rules
for (const [actionType, config] of Object.entries(customRules)) {
  rateLimiter.setCustomRule(actionType as ActionType, config);
}

// Define a mapping for your actions
const actionTypeMap: Record<string, ActionType> = {
  'share-link': 'shareLink',
  'update-user': 'updateUser',
  // Add more mappings as needed
};

// AuthActionClient defined by extending the base one.
// Note that the same initialization options and middleware functions of the base client will also be used for this one.
export const authActionClient = actionClientWithMeta
  // Define rate limiting middleware.
  .use(async ({ next, metadata }) => {
    const ip = (await headers()).get('x-forwarded-for');
    const actionType =
      actionTypeMap[metadata.name] ||
      (customRules[metadata.name] as ActionType | undefined);

    const { success, remaining } = await rateLimiter.limit({
      actionType: actionType as ActionType,
      identifier: `${ip}-${metadata.name}`,
    });

    if (!success) {
      throw new Error('Too many requests');
    }

    return next({
      ctx: {
        ratelimit: {
          remaining,
        },
      },
    });
  })
  .use(async ({ next, metadata }) => {
    const supabase = await supabaseServerClient();
    const {
      data: { user },
    } = await getUserCached(supabase);

    if (!user?.id) {
      throw new Error('Unauthorized');
    }

    //TODO: SETUP ANALYTICS LATER
    // if (metadata) {
    //   const analytics = await setupAnalytics({
    //     userId: user.id,
    //   });

    //   if (metadata.track) {
    //     analytics.track(metadata.track);
    //   }
    // }

    return next({
      ctx: {
        supabase,
        user,
      },
    });
  });
