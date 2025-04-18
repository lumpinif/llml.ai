import type { LinksTreesDB } from '@llml/supabase/types';

interface ApplicationError extends Error {
  info: string;
  status: number;
}

/**
 * Specialized fetcher for links trees data that supports both string URLs and array-based keys
 * Following SWR documentation: https://swr.vercel.app/docs/arguments
 */
export const linksTreesFetcher = async (
  key: string | string[],
): Promise<LinksTreesDB[]> => {
  let url: string;

  if (Array.isArray(key)) {
    // Handle array key format: ['api/llml/links/history', user_id, chat_id]
    const [path, userId, chatId] = key;
    const searchParams = new URLSearchParams();

    if (userId) {
      searchParams.append('user_id', userId);
    }

    if (chatId) {
      searchParams.append('chat_id', chatId);
    }

    url = `/${path}?${searchParams.toString()}`;
  } else {
    // Handle simple string URL
    url = key;
  }

  const res = await fetch(url);

  if (!res.ok) {
    const error = new Error(
      'An error occurred while fetching the links trees data.',
    ) as ApplicationError;

    error.info = await res.json();
    error.status = res.status;

    throw error;
  }

  const data = await res.json();
  // Sort linksTrees by lastUpdated descending to keep consistent order
  const trees: LinksTreesDB[] = data.linksTrees || [];
  return trees.sort(
    (a, b) =>
      new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime(),
  );
};
