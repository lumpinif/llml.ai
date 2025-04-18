'use server';

import { supabaseServerClient } from '@llml/supabase/server';
import type { DataStreamWriter } from 'ai';
import { getUserCached } from '../queries';
import type { LinksTreesDBInsert, Profile } from '../types';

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

export async function insertNewLinksTree({
  linksTreeForDB,
  user_id,
}: {
  linksTreeForDB: LinksTreesDBInsert;
  user_id: Profile['id'];
}) {
  try {
    const supabase = await supabaseServerClient();

    // Insert new tree - set both user_id and last_updated_by to current user
    const { data, error } = await supabase
      .from('links_trees')
      .insert({
        ...linksTreeForDB,
        user_id: user_id, // Set creator
        last_updated_by: user_id, // Set updater
      })
      .select('url')
      .single();

    return { data, error };
  } catch (error) {
    console.error('Error inserting new links tree:', error);
    throw error;
  }
}

export async function saveLinksTree({
  linksTreeForDB,
  user_id,
  rootUrl,
  chat_id,
  dataStream,
  updateExistingTree = true,
}: {
  linksTreeForDB: LinksTreesDBInsert;
  user_id: Profile['id'];
  rootUrl: string;
  chat_id?: string;
  dataStream?: DataStreamWriter;
  updateExistingTree?: boolean;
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

    // First check if this tree already exists for the rootUrl
    const { data: existingTree } = await supabase
      .from('links_trees')
      .select('id, user_id')
      .eq('url', rootUrl)
      .maybeSingle();

    if (existingTree) {
      if (!updateExistingTree) {
        //*-- important to know: make sure the url is not already existed for current chat_id, otherwise this will override the existing record --

        // save the record into user_links_trees only for browser sidebar
        if (chat_id) {
          const { error } = await supabase.from('user_links_trees').upsert({
            user_id: user_id,
            url: rootUrl,
            chat_id: chat_id,
          });

          if (error) {
            console.error('Error saving user links tree to database:', error);
            dataStream?.writeData({
              type: 'error',
              content: `Error saving user links tree to database.`,
            });
          }
        }

        return;
      }

      // Update existing tree - keep original user_id but update last_updated_by
      const { data, error } = await supabase
        .from('links_trees')
        .update({
          ...linksTreeForDB,
          user_id: existingTree.user_id, // Keep original creator
          last_updated_by: user_id, // Set current user as updater
        })
        .eq('id', existingTree.id)
        .select('url')
        .single();

      if (error) {
        console.error('Error updating links tree in database:', error);
        dataStream?.writeData({
          type: 'error',
          content: `Error updating links tree in database.`,
        });
      }

      // save user links tree to user_links_trees table with chat_id
      if (data?.url && chat_id) {
        const { error } = await supabase.from('user_links_trees').upsert({
          user_id: user_id,
          url: data.url,
          chat_id: chat_id,
        });

        if (error) {
          console.error('Error saving user links tree to database:', error);
          dataStream?.writeData({
            type: 'error',
            content: `Error saving user links tree to database.`,
          });
        }
      }
    } else {
      // Insert new tree - set both user_id and last_updated_by to current user
      const { data, error } = await insertNewLinksTree({
        linksTreeForDB,
        user_id,
      });

      if (error) {
        console.error('Error saving links tree to database:', error);
        dataStream?.writeData({
          type: 'error',
          content: `Error saving links tree to database.`,
        });
      }

      // save user links tree to user_links_trees table with chat_id
      if (data?.url && chat_id) {
        const { error } = await supabase.from('user_links_trees').upsert({
          user_id: user_id,
          url: data.url,
          chat_id: chat_id,
        });

        if (error) {
          console.error('Error saving user links tree to database:', error);
          dataStream?.writeData({
            type: 'error',
            content: `Error saving user links tree to database.`,
          });
        }
      }
    }
  } catch (error) {
    console.error('Error saving links tree to database:', error);
    dataStream?.writeData({
      type: 'error',
      content: `Error saving links tree to database.`,
    });
  }
}
