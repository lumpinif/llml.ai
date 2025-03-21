'use client';

import type { BrowsePostResponse } from '@/types/browse/types';
import type { URLNode, URLTree } from '@/types/browser/types';
import type { MapPostResponse } from '@/types/map/types';
import { buildURLTree } from '@/utils/urls/url-tree-builder';
import { createContext, useContext, useEffect, useState } from 'react';

/**
 * Virtual Browser Context Type Definition
 */
export interface VirtualBrowserContextType {
  browseResponses: Record<string, BrowsePostResponse>;
  mapResponses: Record<string, MapPostResponse>;
  urlTree: URLTree;
  activeUrl: string | null;
  setActiveUrl: (url: string | null) => void;
  addBrowseResponse: (url: string, response: BrowsePostResponse) => void;
  addMapResponse: (url: string, response: MapPostResponse) => void;
  getNodeByUrl: (url: string) => URLNode | undefined;
  toggleNodeExpansion: (url: string, forceExpand?: boolean) => void;
}

/**
 * Create the context with null as default value
 */
const VirtualBrowserContext = createContext<VirtualBrowserContextType | null>(
  null,
);

/**
 * Initial test data setup COMMENTED OUT
 */
// const initialBrowseResponses: Record<string, BrowsePostResponse> = {};
// const initialMapResponses: Record<string, MapPostResponse> = {};

// Transform test data into the correct format
// for (const response of realBrowseResponses.successful) {
//   initialBrowseResponses[response.url] = {
//     requestDuration: realBrowseResponses.requestDuration,
//     successful: [response],
//     failed: [],
//   };
// }

// Add the map response for hono.dev
// if (realMapResponses.status === 'success' && realMapResponses.data?.url) {
//   initialMapResponses[realMapResponses.data.url] = realMapResponses;
// }

/**
 * Provider component for virtual browser context
 */
export function VirtualBrowserProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [browseResponses, setBrowseResponses] = useState<
    Record<string, BrowsePostResponse>
  >({});

  const [mapResponses, setMapResponses] = useState<
    Record<string, MapPostResponse>
  >({});

  const [urlTree, setUrlTree] = useState<URLTree>(() =>
    buildURLTree(browseResponses, mapResponses),
  );

  const [activeUrl, setActiveUrl] = useState<string | null>(null);

  // Rebuild URL tree when responses change
  useEffect(() => {
    setUrlTree(buildURLTree(browseResponses, mapResponses));
  }, [browseResponses, mapResponses]);

  const addBrowseResponse = (url: string, response: BrowsePostResponse) => {
    setBrowseResponses((prev) => ({ ...prev, [url]: response }));
  };

  const addMapResponse = (url: string, response: MapPostResponse) => {
    setMapResponses((prev) => ({ ...prev, [url]: response }));
  };

  const getNodeByUrl = (url: string): URLNode | undefined => {
    return urlTree.allUrls[url];
  };

  const toggleNodeExpansion = (url: string, forceExpand?: boolean) => {
    const node = urlTree.allUrls[url];
    if (node) {
      node.isExpanded = forceExpand ?? !node.isExpanded;
      setUrlTree({ ...urlTree }); // Trigger re-render
    }
  };

  return (
    <VirtualBrowserContext.Provider
      value={{
        browseResponses,
        mapResponses,
        urlTree,
        activeUrl,
        setActiveUrl,
        addBrowseResponse,
        addMapResponse,
        getNodeByUrl,
        toggleNodeExpansion,
      }}
    >
      {children}
    </VirtualBrowserContext.Provider>
  );
}

/**
 * Hook to access virtual browser context
 */
export function useVirtualBrowser(): VirtualBrowserContextType {
  const context = useContext(VirtualBrowserContext);
  if (!context) {
    throw new Error(
      'useVirtualBrowser must be used within a VirtualBrowserProvider',
    );
  }
  return context;
}
