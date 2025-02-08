'server-only';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '../clients/server';
import type { Profile, TypedSupabaseClient } from '../types';
import { getUserCached } from './cached/profile';

export async function getUser(client?: TypedSupabaseClient) {
  const supabase = client ?? (await supabaseServerClient());
  return supabase.auth.getUser();
}

export async function getProfileQuery(
  supabase: TypedSupabaseClient,
  userId: Profile['id'],
) {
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
      .eq('id', userId)
      .maybeSingle<Profile>();
    if (error) throw error;
    return profile;
  } catch (error) {
    logger.error(error);
    throw error;
  }
}
