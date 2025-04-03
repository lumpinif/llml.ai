import { tryCatch } from '@/utils/try-catch';
import type { LinkPostResponse } from '@llml-browser/types';
import type { JSONValue } from 'ai';
import { createContentHandler } from '../handler/content-handler';

export const browserContentHandler = createContentHandler<'browser'>({
  kind: 'browser',
  onUpdateBrowserSidebar: async ({ id, dataStream, url, toolOptions }) => {
    const { data: response, error } = await tryCatch(
      fetch('https://api.llml.ai/link', {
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
        content: `Link request failed: ${response?.statusText} ${errorMessage}`,
      });

      throw new Error(
        `Link request failed: ${response?.statusText} ${errorMessage}`,
      );
    }

    const result = (await response.json()) as LinkPostResponse;

    if (result.status === 'error') {
      dataStream.writeData({
        type: 'error',
        content: result.error,
      });
      throw new Error(`Link job failed: ${result.error}`);
    }

    //TODO: REMOVE THIS ?? it is returning the result to the artifact client for debugging use right now
    dataStream.writeData({
      type: 'browser-delta',
      content: JSON.stringify(result),
    });

    if (!result.tree) {
      return;
    }

    // Write the browser sidebar
    if (result.tree) {
      dataStream.writeData({
        id,
        url,
        type: 'browser-sidebar',
        content: result.tree as unknown as JSONValue,
      });
    }

    // return to content handler wrapper to handle the tree saving
    return result;
  },
});
