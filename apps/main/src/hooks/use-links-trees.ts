import { linksTreesFetcher } from '@/utils/links-trees-fetcher';
import { supabaseBrowserClient } from '@llml/supabase/client';
import { deleteUserLinksTree } from '@llml/supabase/mutations';
import type { LinksTreesDB } from '@llml/supabase/types';
import { useCallback } from 'react';
import useSWR from 'swr';

interface UseLinksTreesOptions {
  user_id?: string;
  chat_id?: string;
  initialData?: LinksTreesDB[];
  useDirectClient?: boolean; // Option to use direct Supabase client instead of API
}

/**
 * Client-side Supabase fetcher that directly queries the database
 * This is an alternative to the API endpoint approach
 */
const supabaseClientFetcher = async (
  key: string | string[],
): Promise<LinksTreesDB[]> => {
  // Handle array key format: ['api/llml/links/history', user_id, chat_id]
  if (!Array.isArray(key) || key.length < 2) {
    return [];
  }

  const [_, userId, chatId] = key;

  if (!userId) {
    return [];
  }

  try {
    const supabase = supabaseBrowserClient();
    let allUserLinksTreesUrls: string[] = [];

    // Query to get URLs associated with this user/chat
    const user_links_trees_query = supabase
      .from('user_links_trees')
      .select('url, chat_id')
      .eq('user_id', userId);

    // If chat_id is provided, filter by it
    if (chatId) {
      user_links_trees_query.eq('chat_id', chatId);
    }

    const { data: userLinksTreesUrls, error: userLinksTreesUrlsError } =
      await user_links_trees_query;

    if (userLinksTreesUrlsError) {
      console.error(
        'Error fetching user links trees:',
        userLinksTreesUrlsError,
      );
      return [];
    }

    // Extract URLs from the results
    if (userLinksTreesUrls?.length) {
      allUserLinksTreesUrls = userLinksTreesUrls.map(
        (item: { url: string; chat_id: string }) => item.url,
      );
    }

    // If we have URLs, query the links_trees table for the full data
    if (allUserLinksTreesUrls.length > 0) {
      const { data: userLinksTrees, error: userLinksTreesError } =
        await supabase
          .from('links_trees')
          .select('*')
          .in('url', allUserLinksTreesUrls);

      if (userLinksTreesError) {
        console.error('Error fetching links trees data:', userLinksTreesError);
        return [];
      }

      return userLinksTrees || [];
    }

    return [];
  } catch (error) {
    console.error('Error in supabaseClientFetcher:', error);
    return [];
  }
};

export function useLinksTrees(options: UseLinksTreesOptions) {
  const {
    user_id,
    chat_id,
    initialData = [],
    useDirectClient = true,
  } = options;

  // Use array keys for better caching and dependency tracking
  const linksTreesKey = () => {
    if (user_id && chat_id) {
      return ['api/llml/links/history', user_id, chat_id];
    } else if (user_id) {
      return ['api/llml/links/history', user_id];
    }
    return null;
  };

  // Choose the appropriate fetcher based on the useDirectClient option
  const fetcher = useDirectClient ? supabaseClientFetcher : linksTreesFetcher;

  const { data, isValidating, isLoading, mutate, error } = useSWR<
    LinksTreesDB[]
  >(user_id ? linksTreesKey() : null, fetcher, {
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

        // Check if we already have a tree with the same URL
        const existingTreeIndex = currentData.findIndex(
          (item) => item.url === linksTree.url,
        );

        if (existingTreeIndex !== -1) {
          // Update existing tree
          const updatedTrees = [...currentData];
          updatedTrees[existingTreeIndex] = linksTree;
          return updatedTrees;
        } else {
          // Add new tree to the array
          return [...currentData, linksTree];
        }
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
      if (!user_id || !url) {
        console.error('Cannot remove links tree: missing user_id or url');
        return false;
      }

      return mutate(
        async (currentTrees: LinksTreesDB[] = []) => {
          try {
            // Use the server-side mutation function
            await deleteUserLinksTree({
              user_id,
              url,
              chat_id,
            });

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
    [user_id, chat_id, mutate],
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
