'server-only';

import { unstable_cache } from 'next/cache';
import { revalidateTag } from 'next/cache';
import { cache } from 'react';
import { supabaseServerClient } from '../../clients/server';
import type { TypedSupabaseClient } from '../../types';
import { getUserProfile } from '../profiles';

// request-level deduplication cache
export const getUserCached = cache(async (client?: TypedSupabaseClient) => {
  const supabase = client ?? (await supabaseServerClient());
  return supabase.auth.getUser();
});

export const getUserProfileCached = cache(
  async (client?: TypedSupabaseClient) => {
    const supabase = client ?? (await supabaseServerClient());
    const {
      data: { user },
    } = await getUserCached(supabase);

    if (!user?.id) return null;

    // Call the function returned by unstable_cache immediately
    return unstable_cache(
      () => getUserProfile(supabase),
      ['profiles', user.id],
      {
        tags: [`profile_${user.id}`],
        revalidate: 180,
      },
    )(); // Call the function to get the actual profile data
  },
);

export async function clearUserCache(userId: string): Promise<void> {
  // Revalidate the specific user's profile cache
  revalidateTag(`profile_${userId}`);
}
