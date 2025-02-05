'server-only';

import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { supabaseServerClient } from '../../clients/server';
import type { Chat } from '../../types';
import { getChatByIdQuery } from '../ai';
import { getUserCached } from './profile';

export const getChatByIdCached = cache(
  async ({ chat_id }: { chat_id: Chat['id'] }) => {
    const {
      data: { user },
    } = await getUserCached();

    if (!user?.id) {
      return null;
    }

    const supabase = await supabaseServerClient();

    // Call the function returned by unstable_cache immediately
    return unstable_cache(
      () => getChatByIdQuery({ chat_id, supabaseClient: supabase }),
      ['chat', chat_id],
      { tags: [`chat_${chat_id}`], revalidate: 180 },
    )(); // Call the function to get the actual chat data
  },
);
