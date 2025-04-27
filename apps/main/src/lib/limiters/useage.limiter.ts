'use server';

import { DAILY_MESSAGE_LIMIT } from '@/config';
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

// TODO: HANDLE GUEST USEAGE CHECK SEPARATELY
// CONSIDER ADDING A GUEST TABLE FOR STORING GUEST USER DATA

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

  return {
    profile,
    dailyCount,
    dailyMessageLimit,
  };
}

export async function incrementUsage({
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

// export async function checkProUsage(supabase: TypedSupabaseClient, userId: string) {
//   const { data: userData, error: userDataError } = await supabase
//     .from("users")
//     .select("daily_pro_message_count, daily_pro_reset")
//     .eq("id", userId)
//     .maybeSingle()

//   if (userDataError) {
//     throw new Error("Error fetching user data: " + userDataError.message)
//   }
//   if (!userData) {
//     throw new Error("User not found for ID: " + userId)
//   }

//   let dailyProCount = userData.daily_pro_message_count || 0
//   const now = new Date()
//   const lastReset = userData.daily_pro_reset
//     ? new Date(userData.daily_pro_reset)
//     : null

//   const isNewDay =
//     !lastReset ||
//     now.getUTCFullYear() !== lastReset.getUTCFullYear() ||
//     now.getUTCMonth() !== lastReset.getUTCMonth() ||
//     now.getUTCDate() !== lastReset.getUTCDate()

//   if (isNewDay) {
//     dailyProCount = 0
//     const { error: resetError } = await supabase
//       .from("users")
//       .update({
//         daily_pro_message_count: 0,
//         daily_pro_reset: now.toISOString(),
//       })
//       .eq("id", userId)

//     if (resetError) {
//       throw new Error("Failed to reset pro usage: " + resetError.message)
//     }
//   }

//   if (dailyProCount >= DAILY_LIMIT_PRO_MODELS) {
//     throw new UsageLimitError("Daily Pro model limit reached.")
//   }

//   return {
//     dailyProCount,
//     limit: DAILY_LIMIT_PRO_MODELS,
//   }
// }

// export async function incrementProUsage(
//   supabase: TypedSupabaseClient,
//   userId: string
// ) {
//   const { data, error } = await supabase
//     .from("users")
//     .select("daily_pro_message_count")
//     .eq("id", userId)
//     .maybeSingle()

//   if (error || !data) {
//     throw new Error("Failed to fetch user usage for increment")
//   }

//   const count = data.daily_pro_message_count || 0

//   const { error: updateError } = await supabase
//     .from("users")
//     .update({
//       daily_pro_message_count: count + 1,
//       last_active_at: new Date().toISOString(),
//     })
//     .eq("id", userId)

//   if (updateError) {
//     throw new Error("Failed to increment pro usage: " + updateError.message)
//   }
// }

// export async function checkUsageByModel(
//   supabase: TypedSupabaseClient,
//   userId: string,
//   modelId: string,
//   isAuthenticated: boolean
// ) {
//   if (isProModel(modelId)) {
//     if (!isAuthenticated) {
//       throw new UsageLimitError("You must log in to use this model.")
//     }
//     return await checkProUsage(supabase, userId)
//   }

//   return await checkUsage(supabase, userId)
// }

// export async function incrementUsageByModel(
//   supabase: TypedSupabaseClient,
//   userId: string,
//   modelId: string,
//   isAuthenticated: boolean
// ) {
//   if (isProModel(modelId)) {
//     if (!isAuthenticated) return
//     return await incrementProUsage(supabase, userId)
//   }

//   return await incrementUsage(supabase, userId)
// }
