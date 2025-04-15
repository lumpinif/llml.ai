'use client';

import type { ReadOptions, ReadResponse } from '@llml-browser/types';
import { useMemo } from 'react';
import useSWR from 'swr';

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
  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      errorText || `Failed to fetch: ${response.status} ${response.statusText}`,
    );
  }

  return response.json();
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

interface UseReadUrlReturn {
  /**
   * The data returned from the read endpoint
   */
  data: ReadResponse | undefined;
  /**
   * Whether the request is currently loading
   */
  isLoading: boolean;
  /**
   * Any error that occurred during the request
   */
  error: Error | undefined;
  /**
   * Function to manually trigger a refetch
   */
  mutate: () => Promise<ReadResponse | undefined>;
}

/**
 * Hook for fetching data from the read endpoint
 * @param options Options for the read operation
 * @returns The response data, loading state, and error
 */
export function useReadUrl({
  options,
  enabled = true,
}: UseReadUrlOptions): UseReadUrlReturn {
  // Memoize the URL to prevent unnecessary refetches
  const url = useMemo(
    () => (enabled && options.url !== '' ? constructReadUrl(options) : null),
    [options, enabled],
  );

  const { data, error, isLoading, mutate } = useSWR<ReadResponse, Error>(
    url,
    readFetcher,
    {
      revalidateOnFocus: false,
      revalidateIfStale: false,
      dedupingInterval: 60000, // 1 minute
    },
  );

  return {
    data,
    isLoading,
    error,
    mutate: () => mutate(),
  };
}
