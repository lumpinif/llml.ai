'use server';

import {
  DAILY_FILE_UPLOAD_LIMIT,
  DAILY_MESSAGE_LIMIT,
  DAILY_PRO_MODEL_MESSAGE_LIMIT,
  MONTHLY_LLML_LINKS_LIMIT,
  MONTHLY_LLML_READ_LIMIT,
} from '@/config';
import {
  getTimeResetStatus,
  resetDailyMessage,
  resetLLMLUsage,
} from '@llml/supabase/mutations';
import { supabaseServerClient } from '@llml/supabase/server';
import type { Plans, TypedSupabaseClient } from '@llml/supabase/types';
import type { QueryData } from '@supabase/supabase-js';
import { isProModel } from '../ai/models';
import type { SupportedModel } from '../ai/openproviders/types';
import { FileUploadLimitError, UsageLimitError } from '../errors';

interface UsageLimiterBase {
  isGuest?: boolean;
  user_id?: string;
  guest_id?: string;
  logPrefix?: string;
  supabaseClient?: TypedSupabaseClient;
}

interface ModelUsageLimiterBase extends UsageLimiterBase {
  isProModel?: boolean;
  modelId?: SupportedModel;
}

interface AuthModelUsageLimiter extends ModelUsageLimiterBase {
  isGuest: false;
  user_id: string;
}

interface GuestModelUsageLimiter extends ModelUsageLimiterBase {
  isGuest: true;
  guest_id: string;
}

type ModelUsageLimiter = AuthModelUsageLimiter | GuestModelUsageLimiter;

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

  const { data: user, error: profileError } =
    isGuest === true ? await guestUserQuery : await authUserQuery;

  if (profileError) {
    throw new Error(
      `[${logPrefix}] Error fetching user data: ${profileError.message}`,
    );
  }

  if (!user) {
    throw new Error(`[${logPrefix}] User record not found for id: ${id}`);
  }

  const authProfile = user as AuthUserProfile;

  // Decide which daily limit to use based on user plan.
  const userPlan = isGuest === true ? 'guest' : authProfile.plan;
  const dailyMessageLimit = DAILY_MESSAGE_LIMIT[userPlan];

  // Reset the daily counter if the day has changed (using UTC).
  let dailyCount = user.daily_message_count || 0;

  const { isNewDay } = await getTimeResetStatus(user.daily_message_reset);

  if (isNewDay) {
    dailyCount = 0;
    const table = isGuest ? 'guests' : 'profiles';

    await resetDailyMessage({
      id,
      table,
      isNewDay,
      logPrefix,
      isProModel: false,
      supabaseClient: supabase,
    });
  }

  // Check if the daily limit is reached.
  if (dailyCount >= dailyMessageLimit) {
    throw new UsageLimitError(
      `Daily message limit reached. ${isGuest ? 'Login for 10x higher usage.' : userPlan !== 'pro' ? 'Upgrade plan for higher usage.' : ''}`,
    );
  }

  return null;
}

// Authenticated user Pro models useage limit
export async function checkProModelUsage({
  supabaseClient,
  user_id,
}: AuthModelUsageLimiter) {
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

  if (userPlan === 'free' || userPlan === 'guest') {
    // throw new UsageLimitError('Free users cannot use Pro models.');
    // early return
    return null;
  }

  const dailyProModelMessageLimit = DAILY_PRO_MODEL_MESSAGE_LIMIT[userPlan];

  // Reset the daily counter if the day has changed (using UTC).
  let dailyProModelMessageCount = profile.daily_pro_model_message_count || 0;

  const { isNewDay } = await getTimeResetStatus(profile.daily_pro_model_reset);

  if (isNewDay) {
    dailyProModelMessageCount = 0;

    await resetDailyMessage({
      isNewDay,
      id: user_id,
      isProModel: true,
      plan: userPlan,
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

  const { data: user, error: userError } = await query;

  if (userError || !user) {
    throw new Error(
      `[${logPrefix}] Error fetching user data: ${userError?.message || 'User not found'}`,
    );
  }

  const totalMessageCount =
    isProModel === true
      ? (user as ProModelProfile).total_pro_model_message_count || 0
      : (user as BasicModelProfile).total_message_count || 0;

  const dailyMessageCount =
    isProModel === true
      ? (user as ProModelProfile).daily_pro_model_message_count || 0
      : (user as BasicModelProfile).daily_message_count || 0;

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

interface LLMLUsageBase extends UsageLimiterBase {
  llmlType: 'llml-read' | 'llml-links';
}

interface AuthLLMLUsageLimiter extends LLMLUsageBase {
  isGuest: false;
  user_id: string;
}

interface GuestLLMLUsageLimiter extends LLMLUsageBase {
  isGuest: true;
  guest_id: string;
}

type LLMLUsageLimiter = AuthLLMLUsageLimiter | GuestLLMLUsageLimiter;

type UserWithReadCount = {
  monthly_llml_reset: string | null;
  monthly_llml_read_count: number | null;
  total_read_count?: number | null;
};
type UserWithLinksCount = {
  monthly_llml_reset: string | null;
  monthly_llml_links_count: number | null;
  total_links_count?: number | null;
};

export async function checkLLMLUsage({
  user_id,
  guest_id,
  isGuest,
  llmlType,
  logPrefix = 'checkLLMLUsage',
  supabaseClient,
}: LLMLUsageLimiter) {
  const supabase = supabaseClient ?? (await supabaseServerClient());

  const id = isGuest === true ? guest_id : user_id;

  if (!id) {
    throw new Error(`[${logPrefix}] User ID or guest ID is required`);
  }

  const llmlRead = llmlType === 'llml-read';
  const llmlLinks = llmlType === 'llml-links';

  if (!llmlRead && !llmlLinks) {
    throw new Error(`[${logPrefix}] Invalid LLML action type: ${llmlType}`);
  }

  const llmlColumns = llmlRead
    ? `monthly_llml_read_count`
    : `monthly_llml_links_count`;

  const authUserQuery = supabase
    .from('profiles')
    .select(`plan, monthly_llml_reset, ${llmlColumns}`)
    .eq('id', id)
    .maybeSingle();

  const guestUserQuery = supabase
    .from('guests')
    .select(`monthly_llml_reset, ${llmlColumns}`)
    .eq('id', id)
    .maybeSingle();

  type AuthUserProfile = QueryData<typeof authUserQuery>;

  const { data: user, error: profileError } =
    isGuest === true ? await guestUserQuery : await authUserQuery;

  if (profileError) {
    throw new Error(
      `[${logPrefix}] Error fetching user data: ${profileError.message}`,
    );
  }

  if (!user) {
    throw new Error(`[${logPrefix}] User record not found for id: ${id}`);
  }

  const authProfile = user as AuthUserProfile;

  // Decide which daily limit to use based on user plan.
  const userPlan = isGuest === true ? 'guest' : authProfile.plan;
  const monthlyLLMLLimit = llmlRead
    ? MONTHLY_LLML_READ_LIMIT[userPlan]
    : MONTHLY_LLML_LINKS_LIMIT[userPlan];

  // Reset the monthly counter if the month has changed (using UTC).
  let monthlyCount = llmlRead
    ? (user as UserWithReadCount).monthly_llml_read_count || 0
    : (user as UserWithLinksCount).monthly_llml_links_count || 0;

  const { isNewMonth } = await getTimeResetStatus(user.monthly_llml_reset);

  if (isNewMonth) {
    monthlyCount = 0;
    const table = isGuest ? 'guests' : 'profiles';

    await resetLLMLUsage({
      id,
      table,
      llmlType,
      logPrefix,
      isNewMonth,
      supabaseClient: supabase,
    });
  }

  // Check if the monthly limit is reached.
  if (monthlyCount >= monthlyLLMLLimit) {
    throw new UsageLimitError(
      `Your Monthly ${llmlRead ? 'LLML /read' : 'LLML /links'} limit reached. ${isGuest ? 'Login for 10x higher usage.' : userPlan !== 'pro' ? 'Upgrade plan for higher usage.' : ''}`,
    );
  }

  return null;
}

export async function incrementLLMLUsage({
  llmlType,
  user_id,
  guest_id,
  isGuest,
  supabaseClient,
  logPrefix = 'incrementLLMLUsage',
}: LLMLUsageLimiter) {
  const supabase = supabaseClient ?? (await supabaseServerClient());
  const id = isGuest === true ? guest_id : user_id;

  if (!id) {
    throw new Error(`[${logPrefix}] User ID or guest ID is required`);
  }

  const llmlRead = llmlType === 'llml-read';
  const llmlLinks = llmlType === 'llml-links';

  if (!llmlRead && !llmlLinks) {
    throw new Error(`[${logPrefix}] Invalid LLML action type: ${llmlType}`);
  }

  const llmlColumns = llmlRead
    ? `total_read_count, monthly_llml_read_count`
    : `total_links_count, monthly_llml_links_count`;

  const userTable: 'guests' | 'profiles' =
    isGuest === true ? 'guests' : 'profiles';

  const LLMLUsageUserQuery = supabase
    .from(userTable)
    .select(llmlColumns)
    .eq('id', id)
    .maybeSingle();

  const { data: user, error: userError } = await LLMLUsageUserQuery;

  if (userError || !user) {
    throw new Error(
      `[${logPrefix}] Error fetching user data: ${userError?.message || 'User not found'}`,
    );
  }

  const totalLLMLUsageCount =
    llmlRead === true
      ? (user as UserWithReadCount).total_read_count || 0
      : (user as UserWithLinksCount).total_links_count || 0;

  const monthlyLLMLUsageCount =
    llmlRead === true
      ? (user as UserWithReadCount).monthly_llml_read_count || 0
      : (user as UserWithLinksCount).monthly_llml_links_count || 0;

  // Increment both overall and daily message counts.
  const newOverallCount = totalLLMLUsageCount + 1;
  const newMonthlyCount = monthlyLLMLUsageCount + 1;

  const { error: updateError } = await supabase
    .from(userTable)
    .update(
      llmlRead === true
        ? {
            total_read_count: newOverallCount,
            monthly_llml_read_count: newMonthlyCount,
            last_active_at: new Date().toISOString(),
          }
        : {
            total_links_count: newOverallCount,
            monthly_llml_links_count: newMonthlyCount,
            last_active_at: new Date().toISOString(),
          },
    )
    .eq('id', id);

  if (updateError) {
    throw new Error(
      `[${logPrefix}] Failed to update ${userTable} : ${llmlType}: ${updateError.message}`,
    );
  }
}

interface fileUploadLimiter
  extends Omit<UsageLimiterBase, 'isGuest' | 'guest_id'> {
  plan: Plans;
}

export async function checkFileUploadLimit({
  plan,
  user_id,
  supabaseClient,
  logPrefix = 'checkFileUploadLimit',
}: fileUploadLimiter) {
  if (!user_id) {
    throw new Error(`[${logPrefix}] User ID or guest ID is required`);
  }

  if (plan === 'guest') {
    throw new Error(`[${logPrefix}] You must log in to use this feature.`);
  }

  const supabase = supabaseClient ?? (await supabaseServerClient());

  const now = new Date();
  const startOfToday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const startOfTodayISO = startOfToday.toISOString();

  const { count, error } = await supabase
    .from('chat_attachments')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user_id)
    .gte('created_at', startOfTodayISO);

  if (error) {
    throw new Error(error.message);
  }

  if (count && count >= DAILY_FILE_UPLOAD_LIMIT[plan]) {
    throw new FileUploadLimitError(
      `Only ${DAILY_FILE_UPLOAD_LIMIT[plan]} files uploads allowed per day for your plan.`,
    );
  }

  return count;
}
