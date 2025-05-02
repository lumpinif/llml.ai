import { supabaseAdmin as supabaseAdminClient } from './../clients/admin';
('server-only');

import { logger } from '@llml/logger';
import { supabaseServerClient } from '../clients/server';
import type { Guests, Plans, Profiles, TypedSupabaseClient } from '../types';
import { getUserCached } from './cached/profiles';

export async function getUser(client?: TypedSupabaseClient) {
  const supabase = client ?? (await supabaseServerClient());
  return supabase.auth.getUser();
}

export async function getUserProfile(supabaseClient?: TypedSupabaseClient) {
  const supabase = supabaseClient ?? (await supabaseServerClient());

  const {
    data: { user },
  } = await getUserCached(supabase);

  if (!user?.id) {
    return null;
  }

  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle<Profiles>();
    if (error) throw error;
    return profile;
  } catch (error) {
    logger.error(error);
    throw error;
  }
}

export async function getUserProfileWithActiveSub() {
  const supabase = await supabaseServerClient();

  const {
    data: { user },
  } = await getUser(supabase);

  if (!user?.id)
    return {
      userProfileWithActiveSub: null,
      error: null,
    };

  const { data: userProfileWithActiveSub, error } = await supabase
    .from('profiles')
    .select(`*, subscriptions(*,prices!inner(*, products!inner(*)))`)
    .eq('id', user.id)
    .in('subscriptions.status', ['trialing', 'active'])
    .limit(1, { foreignTable: 'subscriptions' })
    .maybeSingle();

  if (error) throw error;

  return {
    userProfileWithActiveSub,
    error,
  };
}

/**
 * Interface defining the structure of usage data returned by getUserUsages
 */
export interface Usages {
  plan: Plans;
  daily_message_count: number | null;
  daily_message_reset: string | null;
  daily_pro_model_message_count: number | null;
  daily_pro_model_reset: string | null;
  monthly_llml_read_count: number | null;
  monthly_llml_links_count: number | null;
  monthly_llml_reset: string | null;
  total_message_count: number | null;
  total_pro_model_message_count: number | null;
  total_read_count: number | null;
  total_links_count: number | null;
}

export async function getUserUsages({
  guest_id,
  user_id,
}:
  | { guest_id: Guests['id']; user_id: undefined }
  | { user_id: Profiles['id']; guest_id: undefined }): Promise<Usages> {
  const supabase = guest_id
    ? supabaseAdminClient
    : await supabaseServerClient();

  let userId = user_id;

  if (!user_id) {
    if (!guest_id) {
      throw new Error('User or guest id is required');
    }

    const {
      data: { user },
    } = await getUser(supabase);

    userId = user?.id;
  }

  const usageColumns =
    `daily_message_count, daily_message_reset, daily_pro_model_message_count, daily_pro_model_reset, monthly_llml_read_count, monthly_llml_links_count, monthly_llml_reset, total_message_count, total_pro_model_message_count, total_read_count, total_links_count` as const;

  if (guest_id) {
    // get guest usage
    const { data: guest, error } = await supabase
      .from('guests')
      .select(usageColumns)
      .eq('id', guest_id)
      .maybeSingle();

    if (error) throw error;

    if (!guest) {
      throw new Error('Guest profile not found');
    }

    return {
      ...guest,
      plan: 'guest',
    };
  }

  if (!userId) {
    throw new Error('User ID is required after all checks');
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select(`plan, ${usageColumns}`)
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;

  if (!profile) {
    throw new Error('Profile not found');
  }

  return {
    ...profile,
    plan: profile.plan,
  };
}
