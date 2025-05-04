import { UsageLimitError } from '@/lib/errors';
import {
  checkLLMLUsage,
  incrementLLMLUsage,
} from '@/lib/limiters/usage.limiter';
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

const API_LINKS_URL = 'https://api.llml.ai/links';
const API_READ_URL = 'https://api.llml.ai/read';

async function checkUsage(userId: string, isGuest: boolean) {
  try {
    // check llml-read usage
    if (isGuest) {
      await checkLLMLUsage({
        llmlType: 'llml-read',
        isGuest: true,
        guest_id: userId,
      });
    } else {
      await checkLLMLUsage({
        llmlType: 'llml-read',
        isGuest: false,
        user_id: userId,
      });
    }

    return { userId, isGuest, success: true };
  } catch (error) {
    return {
      userId: undefined,
      isGuest: false,
      error:
        error instanceof Error ? error.message : 'Check llml read usage failed',
      success: false,
    };
  }
}

export const browserContentHandler = createContentHandler<'browser'>({
  kind: 'browser',
  onLinksPostResponse: async ({
    user_id,
    url,
    dataStream,
    toolOptions,
    isGuest,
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

    // check usage
    const { success, error: errorString } = await checkUsage(user_id, isGuest);
    if (!success) {
      dataStream.writeData({
        type: 'error',
        content: errorString ?? 'Check usage failed',
      });

      throw new UsageLimitError(errorString ?? 'Check usage failed');
    }

    const { data: response, error } = await tryCatch(
      fetch(API_LINKS_URL, {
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

    // increment usage for user or guest
    if (isGuest && user_id) {
      await incrementLLMLUsage({
        llmlType: 'llml-links',
        isGuest: true,
        guest_id: user_id,
        logPrefix: 'guest incrementLLMLUsage',
      });
    } else if (user_id) {
      await incrementLLMLUsage({
        llmlType: 'llml-links',
        isGuest: false,
        user_id: user_id,
        logPrefix: 'auth incrementLLMLUsage',
      });
    }

    const result = (await response?.json()) as LinksPostResponse;

    if (!result.success) {
      dataStream.writeData({
        type: 'error',
        content: result.error,
      });
    }

    // return to content handler wrapper to handle the tree saving
    return result;
  },
  onReadPostResponse: async ({
    user_id,
    url,
    dataStream,
    toolOptions,
    isGuest,
  }) => {
    dataStream.writeData({
      type: 'browser-delta',
      content: 'streaming',
    });

    const readOptions: ReadOptions = {
      url: url,
      ...toolOptions,
    };

    // check usage
    const { success, error: errorString } = await checkUsage(user_id, isGuest);
    if (!success) {
      dataStream.writeData({
        type: 'error',
        content: errorString ?? 'Check usage failed',
      });
      throw new UsageLimitError(errorString ?? 'Check usage failed');
    }

    const { data: response, error } = await tryCatch(
      fetch(API_READ_URL, {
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

    // increment usage for user or guest
    if (isGuest && user_id) {
      await incrementLLMLUsage({
        llmlType: 'llml-read',
        isGuest: true,
        guest_id: user_id,
        logPrefix: 'guest incrementLLMLUsage',
      });
    } else if (user_id) {
      await incrementLLMLUsage({
        llmlType: 'llml-read',
        isGuest: false,
        user_id: user_id,
        logPrefix: 'auth incrementLLMLUsage',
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
