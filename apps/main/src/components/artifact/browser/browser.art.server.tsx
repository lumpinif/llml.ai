// import { getMarkdown } from '@/actions/browser';
import { tryCatch } from '@/utils/try-catch';
import type {
  LinksOptions,
  LinksPostResponse,
  ReadOptions,
  ReadPostResponse,
} from '@llml-browser/types';
import { RateLimitError } from '@llml/kv/types';
import { createContentHandler } from '../handler/content-handler';

//TODO: ERROR HANDLING

export const browserContentHandler = createContentHandler<'browser'>({
  kind: 'browser',
  onLinksPostResponse: async ({ url, dataStream, toolOptions }) => {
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

    // return to content handler wrapper to handle the tree saving
    return result;
  },
  onReadPostResponse: async ({ url, dataStream, toolOptions }) => {
    dataStream.writeData({
      type: 'browser-delta',
      content: 'streaming',
    });

    const readOptions: ReadOptions = {
      url: url,
      ...toolOptions,
    };

    const { data: response, error } = await tryCatch(
      fetch('https://api.llml.ai/read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...readOptions,
        }),
      }),
    );

    if (!response?.ok || error) {
      const errorMessage = error
        ? error instanceof Error || RateLimitError
          ? error.message
          : error
        : 'Unknown error';

      dataStream.writeData({
        type: 'error',
        content: `Read request failed: ${response?.statusText} ${errorMessage}`,
      });
    }

    const result = (await response?.json()) as ReadPostResponse;

    if (!result.success) {
      dataStream.writeData({
        type: 'error',
        content: result.error,
      });
    }

    // return to content handler wrapper to handle the tree saving
    return result;
  },
});
