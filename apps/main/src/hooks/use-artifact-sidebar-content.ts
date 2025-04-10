'use client';

import { supabaseBrowserClient } from '@llml/supabase/client';
import type { LinksTreesDB } from '@llml/supabase/types';
import { useCallback, useMemo } from 'react';
import useSWR from 'swr';

export interface ArtifactSidebarItem extends LinksTreesDB {}

/**
 * Initial data for the artifact sidebar
 */
export const initialArtifactSidebarData: LinksTreesDB[] = [];

/**
 * Options for the useArtifactSidebarContent hook
 */
interface UseArtifactSidebarContentOptions {
  user_id?: string;
  chat_id?: string;
  initialData?: LinksTreesDB[];
}

/**
 * Hook to manage artifact sidebar content with both local and remote data
 *
 * @param options Configuration options for the hook
 * @returns Object with artifactSidebar data and methods to update it
 */
export function useArtifactSidebarContent(
  options: UseArtifactSidebarContentOptions = {},
): {
  artifactSidebar: LinksTreesDB[];
  isLoading: boolean;
  error: Error | undefined;
  isValidating: boolean;
  addLinkTree: (newLinkTree: LinksTreesDB) => Promise<boolean>;
  removeLinkTree: (url: string) => Promise<boolean>;
  refreshSidebarData: () => Promise<void>;
  updateSidebarWithLinksTree: (linksTreeForDB: LinksTreesDB) => void;
} {
  const {
    user_id: userId,
    chat_id: chatId,
    initialData = initialArtifactSidebarData,
  } = options;

  // Use array keys for better caching and dependency tracking
  const sidebarKey = useMemo(() => {
    if (userId && chatId) {
      return ['artifact-sidebar-content', userId, chatId];
    } else if (userId) {
      return ['artifact-sidebar-content', userId];
    }
    return ['artifact-sidebar-content'];
  }, [userId, chatId]);

  // Fetcher function to load data from Supabase
  const fetchSidebarData = useCallback(async () => {
    if (!userId) {
      return initialData;
    }

    try {
      const supabase = supabaseBrowserClient();

      let query = supabase
        .from('links_trees')
        .select('*')
        .eq('user_id', userId);

      // Filter by chat ID if provided
      if (chatId) {
        // First get URLs associated with this chat
        const { data: userLinksTrees } = await supabase
          .from('user_links_trees')
          .select('url')
          .eq('user_id', userId)
          .eq('chat_id', chatId);

        if (userLinksTrees?.length) {
          const urls = userLinksTrees.map((item: { url: string }) => item.url);
          query = query.in('url', urls);
        }
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching sidebar data:', error);
        return initialData;
      }

      return data || initialData;
    } catch (error) {
      console.error('Error in fetchSidebarData:', error);
      return initialData;
    }
  }, [userId, chatId, initialData]);

  const {
    data: localSidebarData,
    mutate: setLocalSidebarData,
    isLoading,
    error,
    isValidating,
  } = useSWR<LinksTreesDB[]>(userId ? sidebarKey : null, fetchSidebarData, {
    fallbackData: initialData,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    dedupingInterval: 5000, // 5 seconds
  });

  const artifactSidebar = useMemo(() => {
    if (!localSidebarData) return initialData;
    return localSidebarData;
  }, [localSidebarData, initialData]);

  // Function to update the sidebar data
  const setArtifactSidebar = useCallback(
    (
      updaterFn: LinksTreesDB[] | ((current: LinksTreesDB[]) => LinksTreesDB[]),
    ) => {
      setLocalSidebarData((current) => {
        const sidebarToUpdate = current || initialData;

        if (typeof updaterFn === 'function') {
          return updaterFn(sidebarToUpdate);
        }

        return updaterFn;
      }, true); // Set the second parameter to true to revalidate after update
    },
    [setLocalSidebarData, initialData],
  );

  // Function to optimistically update the sidebar with a new link tree without triggering a revalidation
  const updateSidebarWithLinksTree = useCallback(
    (linksTreeForDB: LinksTreesDB) => {
      setLocalSidebarData((draftBrowserSidebar) => {
        // Ensure draftBrowserSidebar is always an array
        const currentSidebar = Array.isArray(draftBrowserSidebar)
          ? draftBrowserSidebar
          : [];

        // Check if we already have a tree with the same URL
        const existingTreeIndex = currentSidebar.findIndex(
          (item) => item.url === linksTreeForDB.url,
        );

        if (existingTreeIndex !== -1) {
          // Update existing tree
          const updatedSidebar = [...currentSidebar];
          updatedSidebar[existingTreeIndex] = linksTreeForDB;
          return updatedSidebar;
        } else {
          // Add new tree
          return [...currentSidebar, linksTreeForDB];
        }
      }, false); // Don't revalidate immediately after update
    },
    [setLocalSidebarData],
  );

  // Function to add a new link tree
  const addLinkTree = useCallback(
    async (newLinkTree: LinksTreesDB) => {
      // Optimistically update the UI
      setLocalSidebarData((current) => {
        const currentData = current || [];
        return [...currentData, newLinkTree];
      }, false);

      try {
        // Persist to database if we have a user ID
        if (userId) {
          const supabase = supabaseBrowserClient();

          // Insert into links_trees table
          const { error: linksTreeError } = await supabase
            .from('links_trees')
            .insert(newLinkTree);

          if (linksTreeError) {
            throw new Error(
              `Failed to insert link tree: ${linksTreeError.message}`,
            );
          }

          // If we have a chat ID, associate the URL with this chat
          if (chatId && newLinkTree.url) {
            const { error: userLinksTreeError } = await supabase
              .from('user_links_trees')
              .insert({
                user_id: userId,
                chat_id: chatId,
                url: newLinkTree.url,
              });

            if (userLinksTreeError) {
              console.error(
                'Error associating URL with chat:',
                userLinksTreeError,
              );
            }
          }
        }

        // Revalidate to ensure our data is fresh
        await setLocalSidebarData(undefined, { revalidate: true });
        return true;
      } catch (error) {
        // Rollback optimistic update on error
        console.error('Error adding link tree:', error);
        await setLocalSidebarData(undefined, { revalidate: true });
        return false;
      }
    },
    [userId, chatId, setLocalSidebarData],
  );

  // Function to remove a link tree
  const removeLinkTree = useCallback(
    async (url: string) => {
      // Optimistically update the UI
      setLocalSidebarData((current) => {
        const currentData = current || [];
        return currentData.filter((item) => item.url !== url);
      }, false);

      try {
        // Remove from database if we have a user ID
        if (userId) {
          const supabase = supabaseBrowserClient();

          // Remove from links_trees table
          const { error: linksTreeError } = await supabase
            .from('links_trees')
            .delete()
            .eq('user_id', userId)
            .eq('url', url);

          if (linksTreeError) {
            throw new Error(
              `Failed to remove link tree: ${linksTreeError.message}`,
            );
          }

          // Also remove associations in user_links_trees
          const { error: userLinksTreeError } = await supabase
            .from('user_links_trees')
            .delete()
            .eq('user_id', userId)
            .eq('url', url);

          if (userLinksTreeError) {
            console.error(
              'Error removing URL associations:',
              userLinksTreeError,
            );
          }
        }

        // Revalidate to ensure our data is fresh
        await setLocalSidebarData(undefined, { revalidate: true });
        return true;
      } catch (error) {
        // Rollback optimistic update on error
        console.error('Error removing link tree:', error);
        await setLocalSidebarData(undefined, { revalidate: true });
        return false;
      }
    },
    [userId, setLocalSidebarData],
  );

  // Function to manually trigger a refresh from the database
  const refreshSidebarData = useCallback(async (): Promise<void> => {
    await setLocalSidebarData(undefined, { revalidate: true });
    // Return void explicitly to match the interface
  }, [setLocalSidebarData]);

  return {
    artifactSidebar,
    isLoading,
    error,
    isValidating,
    addLinkTree,
    removeLinkTree,
    refreshSidebarData,
    updateSidebarWithLinksTree,
  };
}
