import { UsageLimitError } from '@/lib/errors';
import {
  checkLLMLUsage,
  incrementLLMLUsage,
} from '@/lib/limiters/usage.limiter';
import { llmlFetcher } from '@/utils/fetcher';
// import { getMarkdown } from '@/actions/browser';
import type {
  LinksOptions,
  LinksPostResponse,
  ReadOptions,
  ReadPostResponse,
  ReadSuccessResponse,
} from '@llml-browser/types';
import type { JSONValue } from 'ai';
import { createContentHandler } from '../handler/content-handler';

//TODO: ERROR HANDLING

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

    const linksPostResponse = await llmlFetcher<LinksPostResponse>({
      endpoint: 'links',
      linksOptions: linksOptions,
    });

    if (!linksPostResponse.success) {
      const errorMessage = linksPostResponse.error
        ? linksPostResponse.error
        : 'Unknown error';

      dataStream.writeData({
        type: 'error',
        content: `Links request failed: ${errorMessage}`,
      });
    }

    const shouldIncrUsage =
      linksPostResponse.success && linksPostResponse.cached === false;
    // increment usage for user or guest if not cached and success
    if (shouldIncrUsage) {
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
    }

    // return to content handler wrapper to handle the tree saving
    return linksPostResponse;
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

    const readPostResponse = await llmlFetcher<ReadPostResponse>({
      endpoint: 'read',
      readOptions: readOptions,
    });

    if (!readPostResponse?.success) {
      const errorMessage = readPostResponse.error
        ? readPostResponse.error
        : 'Unknown error';

      dataStream.writeData({
        type: 'error',
        content: `Read request failed: ${errorMessage}`,
      });
    } else if (readPostResponse.success) {
      const readSuccessRes = readPostResponse as ReadSuccessResponse;
      dataStream.writeData({
        type: 'read-tool-success-response',
        content: readSuccessRes as unknown as JSONValue,
      });
    }

    const shouldIncrUsage =
      readPostResponse.success && readPostResponse.cached === false;
    // increment usage for user or guest if not cached and success
    if (shouldIncrUsage) {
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
    }

    // return to content handler wrapper to handle the tree saving
    return readPostResponse;
  },
});
