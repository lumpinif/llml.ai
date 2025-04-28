'use server';

import { DAILY_MESSAGE_LIMIT, DAILY_PRO_MODEL_MESSAGE_LIMIT } from '@/config';
import { supabaseServerClient } from '@llml/supabase/server';
import type { TypedSupabaseClient } from '@llml/supabase/types';

// export function isProModel(modelId: string): boolean {
//   return MODELS_PRO.some((m) => m.id === modelId)
// }

// export function isFreeModel(modelId: string): boolean {
//   return MODELS_FREE.some((m) => m.id === modelId)
// }

export class UsageLimitError extends Error {
  code: string;
  constructor(message: string) {
    super(message);
    this.code = 'DAILY_MESSAGE_LIMIT_REACHED';
  }
}

interface UsageLimiterParams {
  supabaseClient?: TypedSupabaseClient;
  user_id: string;
}

interface UsageLimiterByModelParams extends UsageLimiterParams {
  modelId: string;
}

// TODO: HANDLE GUEST USEAGE CHECK SEPARATELY
// CONSIDER ADDING A GUEST TABLE FOR STORING GUEST USER DATA

// Authenticated user basic models message usage limit
export async function checkAuthUserMessageUsage({
  supabaseClient,
  user_id,
}: UsageLimiterParams) {
  const supabase = supabaseClient ?? (await supabaseServerClient());

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('plan, daily_message_count, daily_message_reset')
    .eq('id', user_id)
    .maybeSingle();

  if (profileError) {
    throw new Error(
      `[checkAuthUserMessageUsage] Error fetching user data: ${profileError.message}`,
    );
  }
  if (!profile) {
    throw new Error(
      `[checkAuthUserMessageUsage] User record not found for id: ${user_id}`,
    );
  }

  // Decide which daily limit to use based on user plan.
  const userPlan = profile.plan;
  const dailyMessageLimit = DAILY_MESSAGE_LIMIT[userPlan];

  // Reset the daily counter if the day has changed (using UTC).
  const now = new Date();
  let dailyCount = profile.daily_message_count || 0;

  const lastMessageReset = profile.daily_message_reset
    ? new Date(profile.daily_message_reset)
    : null;

  const isNewDay =
    !lastMessageReset ||
    now.getUTCFullYear() !== lastMessageReset.getUTCFullYear() ||
    now.getUTCMonth() !== lastMessageReset.getUTCMonth() ||
    now.getUTCDate() !== lastMessageReset.getUTCDate();

  if (isNewDay) {
    dailyCount = 0;
    const { error: resetError } = await supabase
      .from('profiles')
      .update({
        daily_message_count: 0,
        daily_message_reset: now.toISOString(),
      })
      .eq('id', user_id);

    if (resetError) {
      throw new Error(
        `[checkAuthUserMessageUsage] Failed to reset daily count: ${resetError.message}`,
      );
    }
  }

  // Check if the daily limit is reached.
  if (dailyCount >= dailyMessageLimit) {
    throw new UsageLimitError('Daily message limit reached.');
  }

  return null;
}

export async function incrementAuthUserDailyMessageUsage({
  supabaseClient,
  user_id,
}: UsageLimiterParams): Promise<void> {
  const supabase = supabaseClient ?? (await supabaseServerClient());

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('total_message_count, daily_message_count')
    .eq('id', user_id)
    .maybeSingle();

  if (profileError || !profile) {
    throw new Error(
      `[incrementUsage] Error fetching user profile: ${profileError?.message || 'User not found'}`,
    );
  }

  const totalMessageCount = profile.total_message_count || 0;
  const dailyMessageCount = profile.daily_message_count || 0;

  // Increment both overall and daily message counts.
  const newOverallCount = totalMessageCount + 1;
  const newDailyCount = dailyMessageCount + 1;

  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      total_message_count: newOverallCount,
      daily_message_count: newDailyCount,
      last_active_at: new Date().toISOString(),
    })
    .eq('id', user_id);

  if (updateError) {
    throw new Error(
      `[incrementUsage] Failed to update usage data: ${updateError.message}`,
    );
  }
}

// Authenticated user Pro models useage limit
export async function checkAuthUserProModelUsage({
  supabaseClient,
  user_id,
}: UsageLimiterParams) {
  const supabase = supabaseClient ?? (await supabaseServerClient());

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('plan, daily_pro_model_message_count, daily_pro_model_reset')
    .eq('id', user_id)
    .maybeSingle();

  if (profileError) {
    throw new Error(
      `[checkAuthUserMessageUsage] Error fetching user data: ${profileError.message}`,
    );
  }
  if (!profile) {
    throw new Error(
      `[checkAuthUserMessageUsage] User record not found for id: ${user_id}`,
    );
  }

  // Decide which daily limit to use based on user plan.
  const userPlan = profile.plan;
  const dailyProModelMessageLimit = DAILY_PRO_MODEL_MESSAGE_LIMIT[userPlan];

  // Reset the daily counter if the day has changed (using UTC).
  const now = new Date();
  let dailyProModelMessageCount = profile.daily_pro_model_message_count || 0;

  const lastProModelMessageReset = profile.daily_pro_model_reset
    ? new Date(profile.daily_pro_model_reset)
    : null;

  const isNewDay =
    !lastProModelMessageReset ||
    now.getUTCFullYear() !== lastProModelMessageReset.getUTCFullYear() ||
    now.getUTCMonth() !== lastProModelMessageReset.getUTCMonth() ||
    now.getUTCDate() !== lastProModelMessageReset.getUTCDate();

  if (isNewDay) {
    dailyProModelMessageCount = 0;
    const { error: resetError } = await supabase
      .from('profiles')
      .update({
        daily_pro_model_message_count: 0,
        daily_pro_model_reset: now.toISOString(),
      })
      .eq('id', user_id);

    if (resetError) {
      throw new Error(
        `[checkAuthUserMessageUsage] Failed to reset daily count: ${resetError.message}`,
      );
    }
  }

  // Check if the daily limit is reached.
  if (dailyProModelMessageCount >= dailyProModelMessageLimit) {
    throw new UsageLimitError('Daily Pro model message limit reached.');
  }

  return null;
}

export async function incrementAuthUserProModelMessageUsage({
  supabaseClient,
  user_id,
}: UsageLimiterParams): Promise<void> {
  const supabase = supabaseClient ?? (await supabaseServerClient());

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(
      'total_pro_model_message_count, daily_pro_model_message_count, daily_pro_model_reset',
    )
    .eq('id', user_id)
    .maybeSingle();

  if (profileError || !profile) {
    throw new Error(
      `[incrementUsage] Error fetching user profile: ${profileError?.message || 'User not found'}`,
    );
  }

  const totalProModelMessageCount = profile.total_pro_model_message_count || 0;
  const dailyProModelMessageCount = profile.daily_pro_model_message_count || 0;

  // Increment both overall and daily message counts.
  const newOverallProCount = totalProModelMessageCount + 1;
  const newDailyProCount = dailyProModelMessageCount + 1;

  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      total_pro_model_message_count: newOverallProCount,
      daily_pro_model_message_count: newDailyProCount,
      last_active_at: new Date().toISOString(),
    })
    .eq('id', user_id);

  if (updateError) {
    throw new Error(
      `[incrementUsage] Failed to update usage data: ${updateError.message}`,
    );
  }
}

// check and increment usage by model
