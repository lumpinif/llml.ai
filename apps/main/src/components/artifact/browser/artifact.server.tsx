import type { MapPostResponse } from '@/types/map/types';
import { tryCatch } from '@/utils/try-catch';
import type { JSONValue } from 'ai';
import { createContentHandler } from '../handler/content-handler';

export const browserContentHandler = createContentHandler<'browser'>({
  kind: 'browser',
  onCreateContent: async ({ dataStream, url, toolOptions }) => {
    const { data: response, error } = await tryCatch(
      fetch('https://api.llml.ai/map', {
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
        content: `Map request failed: ${response?.statusText} ${errorMessage}`,
      });
      throw new Error(
        `Map request failed: ${response?.statusText} ${errorMessage}`,
      );
    }

    const result = (await response.json()) as MapPostResponse;

    if (result.status === 'failed') {
      dataStream.writeData({
        type: 'error',
        content: result.error,
      });
      throw new Error(`Map job failed: ${result.error}`);
    }

    dataStream.writeData({
      type: 'browser-delta',
      content: JSON.stringify(result.data),
    });

    return result.data as JSONValue;
  },
});
