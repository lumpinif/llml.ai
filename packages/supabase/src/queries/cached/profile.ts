'server-only';

import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { supabaseServerClient } from '../../clients/server';
import { getProfileQuery } from '../profile';

// request-level deduplication cache
export const getUserCached = cache(async () => {
  const supabase = await supabaseServerClient();
  return supabase.auth.getUser();
});

export const getUserProfileCached = cache(async () => {
  const {
    data: { user },
  } = await getUserCached();

  if (!user?.id) return null;

  const supabase = await supabaseServerClient();

  // Call the function returned by unstable_cache immediately
  return unstable_cache(
    () => getProfileQuery(supabase, user.id),
    ['profile', user.id],
    { tags: [`profile_${user.id}`], revalidate: 180 },
  )(); // Call the function to get the actual profile data
});
