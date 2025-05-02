'use server';

import { DAILY_MESSAGE_LIMIT, DAILY_PRO_MODEL_MESSAGE_LIMIT } from '@/config';
import {
  getTimeResetStatus,
  resetDailyMessage,
} from '@llml/supabase/mutations';
import { supabaseServerClient } from '@llml/supabase/server';
import type { TypedSupabaseClient } from '@llml/supabase/types';
import type { QueryData } from '@supabase/supabase-js';
import { isProModel } from '../ai/models';
import type { SupportedModel } from '../ai/openproviders/types';
import { UsageLimitError } from '../errors';

interface BaseUsageLimiter {
  isGuest?: boolean;
  user_id?: string;
  guest_id?: string;
  isProModel?: boolean;
  logPrefix?: string;
  modelId?: SupportedModel;
  supabaseClient?: TypedSupabaseClient;
}

interface AuthUsageLimiter extends BaseUsageLimiter {
  isGuest: false;
  user_id: string;
}

interface GuestUsageLimiter extends BaseUsageLimiter {
  isGuest: true;
  guest_id: string;
}

type ModelUsageLimiter = AuthUsageLimiter | GuestUsageLimiter;

export async function checkModelUsage({
  logPrefix = 'checkModelUsage',
  supabaseClient,
  isGuest = false,
  user_id,
  guest_id,
}: ModelUsageLimiter) {
  const supabase = supabaseClient ?? (await supabaseServerClient());
  const id = isGuest === true ? guest_id : user_id;

  if (!id) {
    throw new Error(`[${logPrefix}] User ID or guest ID is required`);
  }

  const authUserQuery = supabase
    .from('profiles')
    .select('plan, daily_message_count, daily_message_reset')
    .eq('id', id)
    .maybeSingle();

  const guestUserQuery = supabase
    .from('guests')
    .select('daily_message_count, daily_message_reset')
    .eq('id', id)
    .maybeSingle();

  type AuthUserProfile = QueryData<typeof authUserQuery>;

  const { data: profile, error: profileError } =
    isGuest === true ? await guestUserQuery : await authUserQuery;

  if (profileError) {
    throw new Error(
      `[${logPrefix}] Error fetching user data: ${profileError.message}`,
    );
  }

  if (!profile) {
    throw new Error(`[${logPrefix}] User record not found for id: ${id}`);
  }

  const authProfile = profile as AuthUserProfile;

  // Decide which daily limit to use based on user plan.
  const userPlan = isGuest === true ? 'guest' : authProfile.plan;
  const dailyMessageLimit = DAILY_MESSAGE_LIMIT[userPlan];

  // Reset the daily counter if the day has changed (using UTC).
  let dailyCount = profile.daily_message_count || 0;

  const { isNewDay } = await getTimeResetStatus(profile.daily_message_reset);

  if (isNewDay) {
    dailyCount = 0;
    const tables = isGuest ? 'guests' : 'profiles';
    // const columnsToUpdate = isGuest
    //   ? {
    //       daily_message_count: 0,
    //       daily_message_reset: now.toISOString(),
    //     }
    //   : {
    //       daily_message_count: 0,
    //       daily_message_reset: now.toISOString(),
    //     };

    // const dailyCountQuery = supabase
    //   .from(tables)
    //   .update(columnsToUpdate)
    //   .eq('id', id);

    // const { error: resetError } = await dailyCountQuery;

    // if (resetError) {
    //   throw new Error(
    //     `[${logPrefix}] Failed to reset daily count: ${resetError.message}`,
    //   );
    // }

    await resetDailyMessage({
      isNewDay,
      idProp: id,
      table: tables,
      logPrefix,
      isProModel: false,
      supabaseClient: supabase,
    });
  }

  // Check if the daily limit is reached.
  if (dailyCount >= dailyMessageLimit) {
    throw new UsageLimitError('Daily message limit reached.');
  }

  return null;
}

// Authenticated user Pro models useage limit
export async function checkProModelUsage({
  supabaseClient,
  user_id,
}: AuthUsageLimiter) {
  const supabase = supabaseClient ?? (await supabaseServerClient());

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('plan, daily_pro_model_message_count, daily_pro_model_reset')
    .eq('id', user_id)
    .maybeSingle();

  if (profileError) {
    throw new Error(
      `[checkProModelUsage] Error fetching user data: ${profileError.message}`,
    );
  }
  if (!profile) {
    throw new Error(
      `[checkProModelUsage] User record not found for id: ${user_id}`,
    );
  }

  // Decide which daily limit to use based on user plan.
  const userPlan = profile.plan;
  const dailyProModelMessageLimit = DAILY_PRO_MODEL_MESSAGE_LIMIT[userPlan];

  // Reset the daily counter if the day has changed (using UTC).
  let dailyProModelMessageCount = profile.daily_pro_model_message_count || 0;

  const { isNewDay } = await getTimeResetStatus(profile.daily_pro_model_reset);

  if (isNewDay) {
    dailyProModelMessageCount = 0;
    // const { error: resetError } = await supabase
    //   .from('profiles')
    //   .update({
    //     daily_pro_model_message_count: 0,
    //     daily_pro_model_reset: now.toISOString(),
    //   })
    //   .eq('id', user_id);

    // if (resetError) {
    //   throw new Error(
    //     `[checkProModelUsage] Failed to reset daily count: ${resetError.message}`,
    //   );
    // }
    await resetDailyMessage({
      isNewDay,
      isProModel: true,
      plan: userPlan,
      idProp: user_id,
      table: 'profiles',
      logPrefix: 'checkProModelUsage',
      supabaseClient: supabase,
    });
  }

  // Check if the daily limit is reached.
  if (dailyProModelMessageCount >= dailyProModelMessageLimit) {
    throw new UsageLimitError('Daily Pro model message limit reached.');
  }

  return null;
}

export async function incrementModelUsage({
  user_id,
  guest_id,
  isGuest,
  supabaseClient,
  isProModel,
  logPrefix = 'incrementModelUsage',
}: ModelUsageLimiter): Promise<void> {
  const supabase = supabaseClient ?? (await supabaseServerClient());
  const id = isGuest === true ? guest_id : user_id;

  if (!id) {
    throw new Error(`[${logPrefix}] User ID or guest ID is required`);
  }

  // disable this if we allow guest to use pro models in the future
  if (isGuest === true && isProModel === true) {
    throw new Error(
      `[${logPrefix}] This model is only available for authenticated users.`,
    );
  }

  const basicModelColumns = `total_message_count, daily_message_count` as const;
  const proModelColumns =
    `total_pro_model_message_count, daily_pro_model_message_count` as const;
  const userTables: 'guests' | 'profiles' =
    isGuest === true ? 'guests' : 'profiles';

  const basicModelQuery = supabase
    .from(userTables)
    .select(basicModelColumns)
    .eq('id', id)
    .maybeSingle();

  const proModelQuery = supabase
    .from(userTables)
    .select(proModelColumns)
    .eq('id', id)
    .maybeSingle();

  type BasicModelProfile = QueryData<typeof basicModelQuery>;
  type ProModelProfile = QueryData<typeof proModelQuery>;

  const query = isProModel ? proModelQuery : basicModelQuery;

  const { data: profileData, error: profileError } = await query;

  if (profileError || !profileData) {
    throw new Error(
      `[${logPrefix}] Error fetching user profile: ${profileError?.message || 'User not found'}`,
    );
  }

  const totalMessageCount =
    isProModel === true
      ? (profileData as ProModelProfile).total_pro_model_message_count || 0
      : (profileData as BasicModelProfile).total_message_count || 0;

  const dailyMessageCount =
    isProModel === true
      ? (profileData as ProModelProfile).daily_pro_model_message_count || 0
      : (profileData as BasicModelProfile).daily_message_count || 0;

  // Increment both overall and daily message counts.
  const newOverallCount = totalMessageCount + 1;
  const newDailyCount = dailyMessageCount + 1;

  const { error: updateError } = await supabase
    .from(userTables)
    .update(
      isProModel === true
        ? {
            total_pro_model_message_count: newOverallCount,
            daily_pro_model_message_count: newDailyCount,
            last_active_at: new Date().toISOString(),
          }
        : {
            total_message_count: newOverallCount,
            daily_message_count: newDailyCount,
            last_active_at: new Date().toISOString(),
          },
    )
    .eq('id', id);

  if (updateError) {
    throw new Error(
      `[${logPrefix}] Failed to update usage data: ${updateError.message}`,
    );
  }
}

// check and increment usage by model
type UsageLimiterByModelParams = ModelUsageLimiter & {
  modelId: SupportedModel;
};

export async function checkUsageByModel({
  supabaseClient,
  user_id,
  modelId,
  guest_id,
  isGuest,
}: UsageLimiterByModelParams) {
  if (isProModel(modelId)) {
    if (!user_id) {
      throw new UsageLimitError(
        'You must log in to use this advanced model. Try a free model instead.',
      );
    }
    return await checkProModelUsage({
      supabaseClient,
      user_id,
      isGuest: false,
    });
  }

  // guest user basic models usage checking must provide guest_id
  if (isGuest === true) {
    return await checkModelUsage({
      supabaseClient,
      user_id,
      guest_id,
      isGuest,
      logPrefix: 'guest checkUsageByModel',
    });
  }

  // auth user basic models usage checking
  return await checkModelUsage({
    supabaseClient,
    user_id,
    isGuest: false,
    logPrefix: 'auth checkUsageByModel',
  });
}

// TODO: checkLLMLUsage()
// TODO: incrementLLMLUsage()
// TODO: checkUsageByLLML()

// TODO: redesign the model selector dialog
