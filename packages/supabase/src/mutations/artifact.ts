'use server';

import { supabaseServerClient } from '@llml/supabase/server';
import type { DataStreamWriter } from 'ai';
import { getUserCached } from '../queries';
import type {
  LinksTreesDBInsert,
  Profiles,
  // TypedSupabaseClient,
} from '../types';
import { mergeLinksTreeForDB } from '../utils/linksTrees.helpers';
import { ensureChat } from './ai';

/**
 * Delete a user links tree record from the database
 * This removes the association between a user and a links tree
 */
export async function deleteUserLinksTree({
  user_id,
  url,
  chat_id,
}: {
  user_id: Profiles['id'];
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

    // if chat-id is not provided, delete from links trees
    if (!chat_id) {
      const { error: deleteError } = await supabase
        .from('links_trees')
        .delete()
        .eq('user_id', user_id)
        .eq('url', url);

      if (deleteError) throw deleteError;

      return { success: true };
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
  links_holistic,
}: {
  linksTreeForDB: LinksTreesDBInsert;
  user_id: Profiles['id'];
  links_holistic?: boolean;
}) {
  try {
    const supabase = await supabaseServerClient();

    // Insert new tree - set both user_id  to current user
    const { data: new_links_tree, error } = await supabase
      .from('links_trees')
      .insert({
        ...linksTreeForDB,
        user_id: user_id, // Set creator
        links_holistic,
      })
      .select('*')
      .single();

    return { data: new_links_tree, error };
  } catch (error) {
    console.error('Error inserting new links tree:', error);
    throw error;
  }
}

interface BaseSaveLinksTreeParams {
  linksTreeForDB: LinksTreesDBInsert;
  user_id: Profiles['id'];
  rootUrl: string;
  chat_id?: string;
  dataStream?: DataStreamWriter;
  links_holistic?: boolean;
}

// When merging is false, targetUrl is optional
interface NonMergingParams extends BaseSaveLinksTreeParams {
  mergingWithExistingTree?: false;
  targetUrl?: string;
}

// When merging is true, targetUrl is required
interface MergingParams extends BaseSaveLinksTreeParams {
  mergingWithExistingTree: true;
  targetUrl: string; // Required when merging
}

// Union type for all possible parameter combinations
type SaveLinksTreeParams = NonMergingParams | MergingParams;

export async function saveLinksTree({
  linksTreeForDB: newLinksTreeForDB,
  user_id,
  rootUrl,
  chat_id,
  dataStream,
  targetUrl,
  mergingWithExistingTree = false,
  /* if the tree coming from /links endpoint, we consider it is holistic, meaning the tree is complete */
  links_holistic = false,
}: SaveLinksTreeParams) {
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
      .select('*')
      .eq('url', rootUrl)
      .eq('user_id', user_id)
      .maybeSingle();

    if (existingTree) {
      if (mergingWithExistingTree) {
        //*-- important to know: make sure the url is not already existed for current chat_id, otherwise this will override the existing record --

        // if it is not overwriting existing tree we are merging the new tree into the existing tree

        const mergedTree = mergeLinksTreeForDB({
          existingTree,
          newTree: newLinksTreeForDB,
          options: {
            targetUrl: targetUrl,
            folderFirst: true,
            linksOrder: 'page',
          },
        });

        const { data: merged_links_tree, error } = await supabase
          .from('links_trees')
          .update({
            ...mergedTree,
            links_holistic:
              existingTree.links_holistic === true || links_holistic === true,
          })
          .eq('id', existingTree.id)
          .eq('user_id', user_id)
          .select('*')
          .single();

        if (error) {
          console.error('Error merging links tree in database:', error);
          dataStream?.writeData({
            type: 'error',
            content: `Error merging links tree in database.`,
          });
        }

        // save the record into user_links_trees only for browser sidebar
        if (merged_links_tree?.url && chat_id) {
          const chatId = await ensureChat({
            user_id,
            chat_id,
            chat_title: `About ${merged_links_tree.name || merged_links_tree.url}`,
          });

          if (typeof chatId === 'string') {
            const { error } = await supabase.from('user_links_trees').upsert({
              user_id: user_id,
              url: merged_links_tree.url,
              chat_id: chatId,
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

        return { data: merged_links_tree, error };
      }

      // if not merging existing tree, override existing tree - keep original user_id
      const { data: updated_links_tree, error } = await supabase
        .from('links_trees')
        .update({
          ...newLinksTreeForDB,
          links_holistic:
            existingTree.links_holistic === true || links_holistic === true,
        })
        .eq('id', existingTree.id)
        .eq('user_id', user_id)
        .select('*')
        .single();

      if (error) {
        console.error('Error updating links tree in database:', error);
        dataStream?.writeData({
          type: 'error',
          content: `Error updating links tree in database.`,
        });
      }

      // save user links tree to user_links_trees table with chat_id
      if (updated_links_tree?.url && chat_id) {
        // ensure chat_id exists, otherwise create a chat

        const chatId = await ensureChat({
          user_id,
          chat_id,
          chat_title: `About ${updated_links_tree.name || updated_links_tree.url}`,
        });

        if (typeof chatId === 'string') {
          const { error } = await supabase.from('user_links_trees').upsert({
            user_id: user_id,
            url: updated_links_tree.url,
            chat_id: chatId,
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

      return { data: updated_links_tree, error };
    } else {
      // Insert new tree - set both user_id to current user
      const { data: new_links_tree, error } = await insertNewLinksTree({
        linksTreeForDB: newLinksTreeForDB,
        user_id,
        links_holistic,
      });

      if (error) {
        console.error('Error saving links tree to database:', error);
        dataStream?.writeData({
          type: 'error',
          content: `Error saving links tree to database.`,
        });
      }

      // save user links tree to user_links_trees table with chat_id
      if (new_links_tree?.url && chat_id) {
        const chatId = await ensureChat({
          user_id,
          chat_id,
          chat_title: `About ${new_links_tree.name || new_links_tree.url}`,
        });

        if (typeof chatId === 'string') {
          const { error } = await supabase.from('user_links_trees').upsert({
            user_id: user_id,
            url: new_links_tree.url,
            chat_id: chatId,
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

      return { data: new_links_tree, error };
    }
  } catch (error) {
    console.error('Error saving links tree to database:', error);
    dataStream?.writeData({
      type: 'error',
      content: `Error saving links tree to database.`,
    });

    return { data: null, error: error as Error };
  }
}

// TODO: REFACTOR THIS
/* interface SaveLinksTreeResult {
  data: any | null;
  error: Error | null;
}

async function upsertUserLinksTree({
  supabase,
  userId,
  url,
  chatId,
  dataStream,
}: {
  supabase: TypedSupabaseClient;
  userId: string;
  url: string;
  chatId: string;
  dataStream?: DataStreamWriter;
}): Promise<Error | null> {
  const { error } = await supabase.from('user_links_trees').upsert({
    user_id: userId,
    url,
    chat_id: chatId,
  });
  if (error) {
    console.error('Error saving user links tree to database:', error);
    dataStream?.writeData({
      type: 'error',
      content: 'Error saving user links tree to database.',
    });
  }
  return error ?? null;
}

export async function saveLinksTree(
  params: SaveLinksTreeParams,
): Promise<SaveLinksTreeResult> {
  const {
    linksTreeForDB: newLinksTreeForDB,
    user_id,
    rootUrl,
    chat_id,
    dataStream,
    targetUrl,
    mergingWithExistingTree = false,
    links_holistic = false,
  } = params;

  let effectiveUserId = user_id;
  try {
    const supabase = await supabaseServerClient();

    // Auth fallback if user_id not provided
    if (!effectiveUserId) {
      const {
        data: { user },
        error: authError,
      } = await getUserCached(supabase);
      if (!user?.id) {
        dataStream?.writeData({ type: 'error', content: 'Unauthorized!' });
        return { data: null, error: new Error('Unauthorized!') };
      }
      if (authError) {
        dataStream?.writeData({ type: 'error', content: authError.message });
        return { data: null, error: authError };
      }
      effectiveUserId = user.id;
    }

    // Check for existing tree
    const { data: existingTree } = await supabase
      .from('links_trees')
      .select('*')
      .eq('url', rootUrl)
      .eq('user_id', effectiveUserId)
      .maybeSingle();

    let resultTree: any = null;
    let error: Error | null = null;

    if (existingTree) {
      if (mergingWithExistingTree) {
        const mergedTree = mergeLinksTreeForDB({
          existingTree,
          newTree: newLinksTreeForDB,
          options: {
            targetUrl,
            folderFirst: true,
            linksOrder: 'page',
          },
        });

        const { data: merged_links_tree, error: mergeError } = await supabase
          .from('links_trees')
          .update({
            ...mergedTree,
            links_holistic: existingTree.links_holistic || links_holistic,
          })
          .eq('id', existingTree.id)
          .eq('user_id', effectiveUserId)
          .select('*')
          .single();

        resultTree = merged_links_tree;
        error = mergeError ?? null;
      } else {
        const { data: updated_links_tree, error: updateError } = await supabase
          .from('links_trees')
          .update({
            ...newLinksTreeForDB,
            links_holistic: existingTree.links_holistic || links_holistic,
          })
          .eq('id', existingTree.id)
          .eq('user_id', effectiveUserId)
          .select('*')
          .single();

        resultTree = updated_links_tree;
        error = updateError ?? null;
      }
    } else {
      const { data: new_links_tree, error: insertError } = await supabase
        .from('links_trees')
        .insert({
          ...newLinksTreeForDB,
          user_id: effectiveUserId,
          links_holistic,
        })
        .select('*')
        .single();

      resultTree = new_links_tree;
      error = insertError ?? null;
    }

    if (error) {
      dataStream?.writeData({
        type: 'error',
        content: 'Error saving links tree to database.',
      });
      return { data: null, error };
    }

    // Upsert user_links_trees if needed
    if (resultTree?.url && chat_id) {
      const chatId = await ensureChat({
        user_id: effectiveUserId,
        chat_id,
        chat_title: `About ${resultTree.name || resultTree.url}`,
      });
      if (typeof chatId === 'string') {
        const upsertError = await upsertUserLinksTree({
          supabase,
          userId: effectiveUserId,
          url: resultTree.url,
          chatId,
          dataStream,
        });
        if (upsertError) {
          return { data: resultTree, error: upsertError };
        }
      }
    }

    return { data: resultTree, error: null };
  } catch (err) {
    console.error('Error saving links tree to database:', err);
    dataStream?.writeData({
      type: 'error',
      content: 'Error saving links tree to database.',
    });
    return { data: null, error: err as Error };
  }
}
 */
