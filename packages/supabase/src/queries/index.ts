'server-only';

import { logger } from '@llml/logger';
import type { Profile, TypedSupabaseClient } from '../types';
import { getUser as getUserCached } from './cached-queries';

export async function getProfileQuery(
  supabase: TypedSupabaseClient,
  userId: Profile['id'],
) {
  const {
    data: { user },
  } = await getUserCached();

  if (!user?.id) {
    return null;
  }

  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .throwOnError()
      .maybeSingle<Profile>();
    return profile;
  } catch (error) {
    logger.error(error);
    throw error;
  }
}
