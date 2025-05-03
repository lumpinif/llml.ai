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
import { cookies } from 'next/headers';
import { createContentHandler } from '../handler/content-handler';

//TODO: ERROR HANDLING

const API_LINKS_URL = 'https://api.llml.ai/links';
const API_READ_URL = 'https://api.llml.ai/read';

async function checkUsage({
  action,
  user_id,
}: {
  action: 'llml-read' | 'llml-links';
  user_id?: string;
}) {
  if (action !== 'llml-read' && action !== 'llml-links') {
    return { userId: undefined, isGuest: false, success: false };
  }

  // Check if we have a user ID or need to use guest ID
  let userId: string;
  let isGuest = false;

  if (user_id) {
    // Authenticated user
    userId = user_id;
  } else {
    // Guest user - get guest ID from cookies
    isGuest = true;
    const cookieStore = await cookies();
    const guestId = cookieStore.get('guest_id')?.value;

    if (!guestId) {
      return { userId: undefined, isGuest, success: false };
    }

    userId = guestId;
  }

  // check llml-read usage
  if (isGuest) {
    await checkLLMLUsage({
      llmlType: action,
      isGuest: true,
      guest_id: userId,
    });
  } else {
    await checkLLMLUsage({
      llmlType: action,
      isGuest: false,
      user_id: userId,
    });
  }

  return { userId, isGuest, success: true };
}

export const browserContentHandler = createContentHandler<'browser'>({
  kind: 'browser',
  onLinksPostResponse: async ({ user_id, url, dataStream, toolOptions }) => {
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

    // check links usage
    const { userId, isGuest, success } = await checkUsage({
      action: 'llml-links',
      user_id,
    });
    if (!success) {
      dataStream.writeData({
        type: 'error',
        content: 'Usage check failed!',
      });

      return;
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
    if (isGuest && userId) {
      await incrementLLMLUsage({
        llmlType: 'llml-links',
        isGuest: true,
        guest_id: userId,
        logPrefix: 'guest incrementLLMLUsage',
      });
    } else if (userId) {
      await incrementLLMLUsage({
        llmlType: 'llml-links',
        isGuest: false,
        user_id: userId,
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
  onReadPostResponse: async ({ user_id, url, dataStream, toolOptions }) => {
    dataStream.writeData({
      type: 'browser-delta',
      content: 'streaming',
    });

    const readOptions: ReadOptions = {
      url: url,
      ...toolOptions,
    };

    // check llml-read usage
    const { userId, isGuest, success } = await checkUsage({
      action: 'llml-read',
      user_id,
    });
    if (!success) {
      dataStream.writeData({
        type: 'error',
        content: 'Usage check failed!',
      });

      return;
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
    if (isGuest && userId) {
      await incrementLLMLUsage({
        llmlType: 'llml-read',
        isGuest: true,
        guest_id: userId,
        logPrefix: 'guest incrementLLMLUsage',
      });
    } else if (userId) {
      await incrementLLMLUsage({
        llmlType: 'llml-read',
        isGuest: false,
        user_id: userId,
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
