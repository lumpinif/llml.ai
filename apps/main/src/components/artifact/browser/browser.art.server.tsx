// import { getMarkdown } from '@/actions/browser';
import { prepareLinksTreeForDB } from '@/utils/artifact/llml.links.helper';
import { tryCatch } from '@/utils/try-catch';
import type { LinksPostResponse } from '@llml-browser/types';
import { supabaseServerClient } from '@llml/supabase/server';
import type { JSONValue } from 'ai';
import { createContentHandler } from '../handler/content-handler';

export const browserContentHandler = createContentHandler<'browser'>({
  kind: 'browser',
  onUpdateBrowserSidebar: async ({
    id,
    url,
    chatId,
    user_id,
    dataStream,
    toolOptions,
  }) => {
    dataStream.writeData({
      type: 'browser-delta',
      content: 'streaming',
    });

    //TODO: ADD AUTH LOGIC AND RATE LIMITTING FOR BACKEND
    const { data: response, error } = await tryCatch(
      fetch('https://api.llml.ai/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: url,
          ...toolOptions,
        }),
      }),
    );

    if (!response?.ok || error) {
      const errorMessage = error
        ? error instanceof Error
          ? error.message
          : error
        : 'Unknown error';

      dataStream.writeData({
        type: 'error',
        content: `Links request failed: ${response?.statusText} ${errorMessage}`,
      });
    }

    const result = (await response?.json()) as LinksPostResponse;

    if (result.status === 'error') {
      dataStream.writeData({
        type: 'error',
        content: result.error,
      });
    }

    //TODO: CONSIDER USING EDGE FUNCTION TO INCREMENTALLY GET MARKDOWN CONTENT OR USE CLOUDFLARE QUEUES

    if (result?.status === 'success' && user_id) {
      const supabase = await supabaseServerClient();
      const linksTree = result.tree;

      const linksTreeForDB = prepareLinksTreeForDB({
        tree: linksTree,
        view: 'preview',
        user_id: user_id,
      });

      // save linksTree to the db
      if (linksTreeForDB) {
        // First check if this tree already exists
        const { data: existingTree } = await supabase
          .from('links_trees')
          .select('id, user_id')
          .eq('url', linksTreeForDB.url)
          .maybeSingle();

        if (existingTree) {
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
            dataStream.writeData({
              type: 'error',
              content: `Error updating links tree in database: ${error.message}`,
            });
          }

          // save user links tree to user_links_trees table with chatId
          if (data?.url && chatId) {
            const { error } = await supabase.from('user_links_trees').insert({
              user_id: user_id,
              url: data.url,
              chat_id: chatId,
            });

            if (error) {
              console.error('Error saving user links tree to database:', error);
              dataStream.writeData({
                type: 'error',
                content: `Error saving user links tree to database: ${error.message}`,
              });
            }
          }
        } else {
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

          if (error) {
            console.error('Error saving links tree to database:', error);
            dataStream.writeData({
              type: 'error',
              content: `Error saving links tree to database: ${error.message}`,
            });
          }

          // save user links tree to user_links_trees table with chatId
          if (data?.url && chatId) {
            const { error } = await supabase.from('user_links_trees').insert({
              user_id: user_id,
              url: data.url,
              chat_id: chatId,
            });

            if (error) {
              console.error('Error saving user links tree to database:', error);
              dataStream.writeData({
                type: 'error',
                content: `Error saving user links tree to database: ${error.message}`,
              });
            }
          }
        }

        // stream the saved links tree to browser sidebar
        dataStream.writeData({
          id,
          chat_id: chatId,
          user_id: user_id,
          url: result.targetUrl,
          type: 'browser-sidebar',
          links_trees: linksTreeForDB as unknown as JSONValue,
        });
      }
    }

    // return to content handler wrapper to handle the tree saving
    return result;
  },
});
