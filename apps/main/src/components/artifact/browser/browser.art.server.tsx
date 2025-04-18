// import { getMarkdown } from '@/actions/browser';
import { prepareLinksTreeForDB } from '@/utils/artifact/llml.links.helper';
import { tryCatch } from '@/utils/try-catch';
import type { LinksOptions, LinksPostResponse } from '@llml-browser/types';
import { saveLinksTree } from '@llml/supabase/mutations';
import type { JSONValue } from 'ai';
import { createContentHandler } from '../handler/content-handler';

export const browserContentHandler = createContentHandler<'browser'>({
  kind: 'browser',
  onUpdateBrowserSidebar: async ({
    id,
    url,
    chat_id,
    user_id,
    dataStream,
    toolOptions,
  }) => {
    dataStream.writeData({
      type: 'browser-delta',
      content: 'streaming',
    });

    const linksOptions: LinksOptions = {
      url: url,
      ...toolOptions,
      subdomainAsRootUrl: true,
      linksOrder: 'page',
      folderFirst: true,
    };

    //TODO: ADD AUTH LOGIC AND RATE LIMITTING FOR BACKEND
    const { data: response, error } = await tryCatch(
      fetch('https://api.llml.ai/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...linksOptions,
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
      const linksTree = result.tree;

      const linksTreeForDB = prepareLinksTreeForDB({
        tree: linksTree,
        view: 'preview',
        user_id: user_id,
      });

      // save linksTree to the db
      if (linksTreeForDB) {
        await saveLinksTree({
          chat_id,
          user_id,
          linksTreeForDB,
          dataStream,
          rootUrl: linksTreeForDB.url,
        });

        // stream the saved links tree to browser sidebar
        dataStream.writeData({
          id,
          chat_id: chat_id,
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
