'use server';

import { supabaseServerClient } from '@llml/supabase/server';
import { getUserCached } from '../queries';
import type { Profile } from '../types';

/**
 * Delete a user links tree record from the database
 * This removes the association between a user and a links tree
 */
export async function deleteUserLinksTree({
  user_id,
  url,
  chat_id,
}: {
  user_id: Profile['id'];
  url: string;
  chat_id?: string;
}) {
  try {
    const supabase = await supabaseServerClient();

    // Verify user authentication if user_id is not provided explicitly
    if (!user_id) {
      const {
        data: { user },
        error: authError,
      } = await getUserCached(supabase);

      if (!user || !user.id) {
        throw new Error('Unauthorized!');
      }

      if (authError) throw authError;

      user_id = user.id;
    }

    // Build the delete query
    let query = supabase
      .from('user_links_trees')
      .delete()
      .eq('user_id', user_id)
      .eq('url', url);

    // Add chat_id filter if provided
    if (chat_id) {
      query = query.eq('chat_id', chat_id);
    }

    const { error: deleteError } = await query;

    if (deleteError) throw deleteError;

    return { success: true };
  } catch (error) {
    console.error('Failed to delete user links tree:', error);
    throw error;
  }
}
