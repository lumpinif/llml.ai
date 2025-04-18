'use client';

import {
  createLinksTree,
  findUrlInLinksTrees,
  prepareLinksTreeForDB,
} from '@/utils/artifact/llml.links.helper';
import { withTimeout } from '@/utils/with-timeout';
import type { ReadOptions, ReadResponse } from '@llml-browser/types';
import { saveLinksTree } from '@llml/supabase/mutations';
import type { LinksTreesDB } from '@llml/supabase/types';
import { useCallback, useMemo } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';

/**
 * Constructs a URL with query parameters for the read endpoint
 * @param options The options for the read operation
 * @returns A URL string with query parameters
 */
function constructReadUrl(options: ReadOptions): string {
  const url = new URL('/api/read', window.location.origin);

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
        const errorText = await response.text();
        throw new Error(
          errorText ||
            `Failed to fetch: ${response.status} ${response.statusText}`,
        );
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
  user_id: string;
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
      updateSidebarWithLinksTree,
      chat_id,
    }: NavigateToUrlOptions) => {
      const currentLinksTrees = getLinksTreesForCurrentChat();
      const urlExists = findUrlInLinksTrees(currentLinksTrees, newUrl);

      if (!urlExists) {
        const newUrlKey = constructReadUrl({ ...options, url: newUrl });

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
            view: 'preview',
            user_id,
          }) as LinksTreesDB;

          if (linksTreeForDB) {
            // save the new tree to the database if not already existing
            await saveLinksTree({
              user_id,
              chat_id,
              linksTreeForDB,
              rootUrl: linksTreeForDB.url,
              updateExistingTree: false,
            });

            updateSidebarWithLinksTree({ linksTree: linksTreeForDB });
          }
        }
      }
    },
    [globalMutate, options],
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
