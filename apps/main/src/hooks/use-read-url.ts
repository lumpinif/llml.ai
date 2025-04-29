'use client';

import {
  createLinksTree,
  findUrlInLinksTrees,
  prepareLinksTreeForDB,
} from '@/utils/artifact/llml.links.helper';
import { withTimeout } from '@/utils/with-timeout';
import type { ReadOptions, ReadResponse } from '@llml-browser/types';
import { RateLimitError } from '@llml/kv/types';
import { saveLinksTree } from '@llml/supabase/mutations';
import type { LinksTreesDB } from '@llml/supabase/types';
import { mergeLinksTreeForDB } from '@llml/supabase/utils/linksTrees.helpers';
import { useCallback, useMemo } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';

/**
 * Constructs a URL with query parameters for the read endpoint
 * @param options The options for the read operation
 * @returns A URL string with query parameters
 */
function constructReadUrl(options: ReadOptions): string {
  const url = new URL('/api/llml/read', window.location.origin);

  // Add required url parameter
  url.searchParams.append('url', options.url);

  // Add optional parameters if they differ from defaults
  if (options.metadata === false) {
    url.searchParams.append('metadata', 'false');
  }

  if (options.markdown === false) {
    url.searchParams.append('markdown', 'false');
  }

  if (options.cleanedHtml === false) {
    url.searchParams.append('cleanedHtml', 'false');
  }

  if (options.robots === true) {
    url.searchParams.append('robots', 'true');
  }

  return url.toString();
}

/**
 * Custom fetcher for the read endpoint that handles errors
 * @param url The URL to fetch
 * @returns The response data
 */
async function readFetcher(url: string): Promise<ReadResponse> {
  return withTimeout(
    (async () => {
      const response = await fetch(url);

      if (!response.ok) {
        // Special handling for rate limit (429) errors
        if (response.status === 429) {
          const errorData = await response.json().catch(() => null);
          // Check for the standardized error code instead of message content
          if (errorData?.code === 'RATE_LIMIT_EXCEEDED') {
            // Use the RateLimitError class from @llml/kv/types
            throw new RateLimitError(
              errorData.error,
              errorData.retryAfterSeconds || 60,
              errorData.actionType,
              errorData.limit,
            );
          }
          throw new Error('Too many requests. Please try again later.');
        }

        // Handle other errors
        const errorText = await response.text();
        try {
          // Try to parse as JSON
          const errorJson = JSON.parse(errorText);
          if (errorJson.error) {
            throw new Error(errorJson.error);
          }
        } catch (e) {
          // If not JSON or no error field, use the raw text
          throw new Error(
            errorText ||
              `Failed to fetch: ${response.status} ${response.statusText}`,
          );
        }
      }

      return response.json();
    })(),
    15000, // 15 seconds timeout, adjust as needed
    'Read request timed out',
  );
}

interface UseReadUrlOptions {
  /**
   * The options for the read operation
   */
  options: ReadOptions;
  /**
   * Whether to enable or disable the request
   * @default true
   */
  enabled?: boolean;
}

interface NavigateToUrlOptions {
  newUrl: string;
  user_id?: string;
  is_guest?: boolean;
  chat_id: string;
  getLinksTreesForCurrentChat: () => LinksTreesDB[];
  updateSidebarWithLinksTree: (args: { linksTree: LinksTreesDB }) => void;
}

/**
 * Hook for fetching data from the read endpoint
 * @param options Options for the read operation
 * @returns The response data, loading state, and error
 */
export function useReadUrl({ options, enabled = true }: UseReadUrlOptions) {
  // Memoize the URL to prevent unnecessary refetches
  const url = useMemo(
    () => (enabled && options.url !== '' ? constructReadUrl(options) : null),
    [options, enabled],
  );

  const { data, error, isLoading, mutate, ...rest } = useSWR<
    ReadResponse,
    Error
  >(url, readFetcher, {
    revalidateOnFocus: false,
    revalidateIfStale: true,
    dedupingInterval: 60000, // 1 minute
  });

  const navigateToUrl = useCallback(
    async ({
      newUrl,
      getLinksTreesForCurrentChat,
      user_id,
      is_guest = false,
      updateSidebarWithLinksTree,
      chat_id,
    }: NavigateToUrlOptions) => {
      if (!newUrl) return;

      const currentLinksTrees = getLinksTreesForCurrentChat();
      const urlExists = findUrlInLinksTrees(currentLinksTrees, newUrl);

      if (!urlExists) {
        const newUrlKey = constructReadUrl({
          ...options,
          url: newUrl,
        });

        if (newUrlKey) {
          try {
            // Use global mutate with a fetcher for the new key
            const freshReadResponse = await globalMutate(newUrlKey, () =>
              readFetcher(newUrlKey),
            );

            if (
              freshReadResponse &&
              typeof freshReadResponse === 'object' &&
              freshReadResponse.success
            ) {
              // Use the fresh readResponse to create the new tree
              const newTree = createLinksTree({
                url: newUrl,
                readResponse: freshReadResponse,
              });

              const linksTreeForDB = prepareLinksTreeForDB({
                tree: newTree,
                user_id: user_id || '',
              }) as LinksTreesDB;

              if (linksTreeForDB) {
                const existingTree = currentLinksTrees.find(
                  (tree) => tree.rootUrl === linksTreeForDB.rootUrl,
                );

                if (existingTree) {
                  const mergedTree = mergeLinksTreeForDB({
                    newTree: linksTreeForDB,
                    existingTree: existingTree,
                    options: {
                      targetUrl: newUrl,
                      folderFirst: true,
                      linksOrder: 'page',
                    },
                  });

                  if (mergedTree) {
                    // First update the UI optimistically
                    updateSidebarWithLinksTree({
                      linksTree: mergedTree as LinksTreesDB,
                    });

                    // Only save to database if user is logged in and not a guest
                    if (user_id && !is_guest) {
                      await saveLinksTree({
                        user_id,
                        chat_id,
                        linksTreeForDB: mergedTree,
                        rootUrl: linksTreeForDB.url,
                        mergingWithExistingTree: false,
                      });

                      // After successful save, trigger a revalidation to get the latest data
                      await globalMutate([
                        'api/llml/links/history',
                        user_id,
                        chat_id,
                      ]);
                    }
                  }
                } else {
                  // For new trees (not merging)
                  if (!user_id || is_guest) {
                    updateSidebarWithLinksTree({
                      linksTree: linksTreeForDB,
                    });
                    return;
                  }

                  const { data, error } = await saveLinksTree({
                    user_id,
                    chat_id,
                    linksTreeForDB,
                    rootUrl: linksTreeForDB.url,
                    mergingWithExistingTree: true,
                    targetUrl: newUrl,
                  });

                  if (data && !error) {
                    updateSidebarWithLinksTree({ linksTree: data });
                  }

                  // After successful save, trigger a revalidation to get the latest data
                  await globalMutate([
                    'api/llml/links/history',
                    user_id,
                    chat_id,
                  ]);
                }
              }
            }
          } catch (error) {
            // Handle rate limit error gracefully
            const isRateLimitError =
              error instanceof Error &&
              'code' in error &&
              (error as RateLimitError).code === 'RATE_LIMIT_EXCEEDED';
            if (isRateLimitError) {
              // Option 1: Ignore silently
              return;
            }
          }
        }
      }
    },
    [options],
  );

  return {
    data,
    isLoading,
    error,
    mutate,
    ...rest,
    navigateToUrl,
  };
}
