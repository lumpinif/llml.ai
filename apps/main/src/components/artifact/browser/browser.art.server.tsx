import { getMarkdown } from '@/actions/browser';
import { tryCatch } from '@/utils/try-catch';
import type { LinkPostResponse } from '@llml-browser/types';
import type { JSONValue } from 'ai';
import { createContentHandler } from '../handler/content-handler';

export const browserContentHandler = createContentHandler<'browser'>({
  kind: 'browser',
  onUpdateBrowserSidebar: async ({ id, dataStream, url, toolOptions }) => {
    dataStream.writeData({
      type: 'browser-delta',
      content: 'streaming',
    });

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
    }

    const result = (await response?.json()) as LinkPostResponse;

    if (result.status === 'error') {
      dataStream.writeData({
        type: 'error',
        content: result.error,
      });
    }

    // Write the full response to browser sidebar
    if (result.status === 'success') {
      // convert rawHtml into markdown if there is one
      if (result?.rawHtml) {
        const readabilityMarkdown = await getMarkdown({
          html: result.rawHtml,
          url: result.targetUrl,
        });

        dataStream.writeData({
          id,
          url: result.targetUrl,
          type: 'browser-sidebar',
          content: result as unknown as JSONValue,
          markdown: readabilityMarkdown,
        });

        return;
      }

      dataStream.writeData({
        id,
        url: result.targetUrl,
        type: 'browser-sidebar',
        content: result as unknown as JSONValue,
      });
    }

    // return to content handler wrapper to handle the tree saving
    return result;
  },
});
