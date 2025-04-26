'server-only';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '../clients/server';
import type { Profiles, TypedSupabaseClient } from '../types';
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
