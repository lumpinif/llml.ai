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
    dataStream,
    url,
    toolOptions,
    user,
    chatId,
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
    // Write the full response to browser sidebar
    // if (result.status === 'success') {
    //   // convert rawHtml into markdown if there is one
    //   if (result?.rawHtml) {
    //     const readabilityMarkdown = await getMarkdown({
    //       html: result.rawHtml,
    //       url: result.targetUrl,
    //     });

    //     dataStream.writeData({
    //       id,
    //       url: result.targetUrl,
    //       type: 'browser-sidebar',
    //       response: result as unknown as JSONValue,
    //       markdown: readabilityMarkdown,
    //     });

    //     return result;
    //   }

    //   dataStream.writeData({
    //     id,
    //     url: result.targetUrl,
    //     type: 'browser-sidebar',
    //     response: result as unknown as JSONValue,
    //   });
    // }

    //TODO: MOVE THE DATA PERSISTANCE LOGIC HERE

    if (result?.status === 'success' && user) {
      const supabase = await supabaseServerClient();
      const linksTree = result.tree;

      const linksTreeForDB = prepareLinksTreeForDB({
        tree: linksTree,
        view: 'preview',
        user_id: user.id,
      });

      // save linksTree to the db
      if (linksTreeForDB) {
        const { data, error } = await supabase
          .from('links_trees')
          .upsert({ ...linksTreeForDB })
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
            user_id: user.id,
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

        // stream the saved links tree to browser sidebar
        dataStream.writeData({
          id,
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
