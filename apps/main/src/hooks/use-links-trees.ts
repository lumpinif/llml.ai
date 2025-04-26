import { deleteUserLinksTree } from '@llml/supabase/mutations';
import type { LinksTreesDB } from '@llml/supabase/types';
import { useCallback } from 'react';
import useSWR from 'swr';

interface UseLinksTreesOptions {
  user_id?: string;
  chat_id?: string;
  initialData?: LinksTreesDB[];
  linksTreesKeyProps?: string | string[];
  // gettingAllUserLinksTrees?: boolean;
  is_guest?: boolean;
}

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
  return trees;
};

export function useLinksTrees(options: UseLinksTreesOptions) {
  const {
    user_id,
    chat_id,
    initialData = [],
    linksTreesKeyProps,
    /* if uses this option, it will lost the ssr rendering */
    // gettingAllUserLinksTrees = true,
    is_guest = false,
  } = options;

  // Use array keys for better caching and dependency tracking
  const linksTreesKey = () => {
    if (linksTreesKeyProps) {
      return linksTreesKeyProps;
    }
    if (user_id && chat_id) {
      return ['api/llml/links/history', user_id, chat_id];
    } else if (user_id) {
      /* USED FOR GETTING ALL USER LINKS TREES */
      return ['api/llml/links/history', user_id];
    } else {
      return 'links-trees';
    }
  };

  const fetcher = linksTreesFetcher;

  const { data, isValidating, isLoading, mutate, error } = useSWR<
    LinksTreesDB[]
  >(linksTreesKey(), user_id && !is_guest ? fetcher : null, {
    fallbackData: initialData || [],
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    dedupingInterval: 2000, // 2 seconds
  });

  /**
   * Update the sidebar with a new links tree (UI only)
   * This function only updates the local SWR cache for immediate UI updates.
   * The actual server-side persistence happens in browser.art.server.tsx.
   */
  const updateSidebarWithLinksTree = useCallback(
    ({
      linksTree,
    }: {
      linksTree: LinksTreesDB;
    }) => {
      // Define the update function that will be used for all operations
      const updateFn = (currentTrees: LinksTreesDB[] = []) => {
        const currentData = Array.isArray(currentTrees) ? currentTrees : [];

        // Clone and insert/update linksTree
        const newTrees = [...currentData];
        const idx = newTrees.findIndex((item) => item.url === linksTree.url);
        if (idx !== -1) {
          newTrees[idx] = linksTree;
        } else {
          newTrees.unshift(linksTree);
        }
        // Always sort by lastUpdated descending
        return newTrees.sort(
          (a, b) =>
            new Date(b.lastUpdated).getTime() -
            new Date(a.lastUpdated).getTime(),
        );
      };

      // Update the local SWR cache with optimistic UI updates
      return mutate(updateFn, {
        optimisticData: updateFn,
        populateCache: updateFn,
        rollbackOnError: true,
        revalidate: false, // No need to revalidate as server updates are handled separately
      });
    },
    [mutate],
  );

  /**
   * Remove a links tree from the user_links_trees table
   * This function removes the record from Supabase and updates the UI optimistically
   */
  const removeUserLinksTrees = useCallback(
    async ({
      url,
      shouldRevalidate = false,
    }: {
      url: string;
      shouldRevalidate?: boolean;
    }) => {
      if (!url) {
        console.error('Cannot remove links tree: missing url');
        return false;
      }

      return mutate(
        async (currentTrees: LinksTreesDB[] = []) => {
          try {
            if (user_id && !is_guest) {
              // Use the server-side mutation function
              await deleteUserLinksTree({
                user_id,
                url,
                chat_id,
              });
            }

            // Return filtered data
            return currentTrees.filter((item) => item.url !== url);
          } catch (error) {
            console.error('Error in removeUserLinksTrees:', error);
            throw error;
          }
        },
        {
          optimisticData: (currentTrees: LinksTreesDB[] = []) =>
            currentTrees.filter((item) => item.url !== url),
          rollbackOnError: (error: unknown) => {
            // Don't rollback on navigation aborts
            return error instanceof Error && error.name !== 'AbortError';
          },
          revalidate: shouldRevalidate,
        },
      );
    },
    [user_id, chat_id, mutate, is_guest],
  );

  return {
    data,
    error,
    mutate,
    isLoading,
    isValidating,
    updateSidebarWithLinksTree,
    removeUserLinksTrees,
  };
}
