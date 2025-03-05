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
    .from('profile')
    .select(`*, subscriptions!inner(*,prices!inner(*, products!inner(*)))`)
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
