'server-only';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '../clients/server';
import type { Profile, TypedSupabaseClient } from '../types';
import { getUserCached } from './cached/profile';

export async function getUser(client?: TypedSupabaseClient) {
  const supabase = client ?? (await supabaseServerClient());
  return supabase.auth.getUser();
}

export async function getProfileQuery(supabase: TypedSupabaseClient) {
  const {
    data: { user },
  } = await getUserCached(supabase);

  if (!user?.id) {
    return null;
  }

  try {
    const { data: profile, error } = await supabase
      .from('profile')
      .select('*')
      .eq('id', user.id)
      .maybeSingle<Profile>();
    if (error) throw error;
    return profile;
  } catch (error) {
    logger.error(error);
    throw error;
  }
}

export async function getUserProfileWithActiveSub(user_id?: string) {
  let userId: string | undefined = user_id;

  const supabase = await supabaseServerClient();

  if (!user_id) {
    const {
      data: { user },
    } = await getUserCached(supabase);
    userId = user?.id;
  }

  const { data: userProfileWithActiveSub, error } = await supabase
    .from('profile')
    .select(`*, subscriptions!inner(*,prices!inner(*, products!inner(*)))`)
    .limit(1, { foreignTable: 'subscriptions' })
    .eq('id', userId ?? '')
    .in('subscriptions.status', ['trialing', 'active'])
    .maybeSingle();

  if (error) throw error;

  return {
    userProfileWithActiveSub,
    error,
  };
}
