'use client';

import type { BrowsePostResponse } from '@/types/browse/types';
import type { URLNode, URLTree } from '@/types/browser/types';
import type { MapPostResponse } from '@/types/map/types';
import { buildURLTree } from '@/utils/url-tree-builder';
import { Button } from '@llml/ui/components/ui/button';
import { Input } from '@llml/ui/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { ExternalLink, PanelLeftOpen, RefreshCwIcon, X } from 'lucide-react';
import { createContext, useContext, useEffect, useState } from 'react';
import { useArtifacts } from '../artifacts-context';
import {
  ArtifactsSidebarTrigger,
  useArtifactsSidebar,
} from './artifacts-sidebar';
import { BrowserContent } from './browser-content';
import { BrowserSidebar } from './browser-sidebar';
import { realBrowseResponses, realMapResponses } from './real-test-data';

interface VirtualBrowserContextType {
  browseResponses: Record<string, BrowsePostResponse>;
  mapResponses: Record<string, MapPostResponse>;
  urlTree: URLTree;
  activeUrl: string | null;
  setActiveUrl: (url: string | null) => void;
  addBrowseResponse: (url: string, response: BrowsePostResponse) => void;
  addMapResponse: (url: string, response: MapPostResponse) => void;
  getNodeByUrl: (url: string) => URLNode | undefined;
  toggleNodeExpansion: (url: string) => void;
}

const VirtualBrowserContext = createContext<VirtualBrowserContextType | null>(
  null,
);

/**
 * Initial test data setup
 */
const initialBrowseResponses: Record<string, BrowsePostResponse> = {};
const initialMapResponses: Record<string, MapPostResponse> = {};

// Transform test data into the correct format
for (const response of realBrowseResponses.successful) {
  initialBrowseResponses[response.url] = {
    requestDuration: realBrowseResponses.requestDuration,
    successful: [response],
    failed: [],
  };
}

// Add the map response for hono.dev
if (realMapResponses.status === 'success' && realMapResponses.data?.url) {
  initialMapResponses[realMapResponses.data.url] = realMapResponses;
}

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
  >(initialBrowseResponses);

  const [mapResponses, setMapResponses] =
    useState<Record<string, MapPostResponse>>(initialMapResponses);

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

  const toggleNodeExpansion = (url: string) => {
    const node = urlTree.allUrls[url];
    if (node) {
      node.isExpanded = !node.isExpanded;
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

export function VirtualBrowser() {
  const {
    browseResponses,
    mapResponses,
    activeUrl,
    urlTree,
    getNodeByUrl,
    toggleNodeExpansion,
  } = useVirtualBrowser();
  const { toggleVisibility } = useArtifacts();
  const { state } = useArtifactsSidebar();

  const browsePostResponse = browseResponses[activeUrl || ''];
  const url = browsePostResponse?.successful?.[0]?.url || activeUrl || '';

  return (
    <div className="flex size-full">
      <BrowserSidebar />
      <div className="relative flex size-full flex-col overflow-hidden bg-background">
        {/* Browser header */}
        <div className="flex items-center justify-between gap-x-2 border-b p-2">
          {/* Browser sidebar toggle */}
          <div className="flex items-center gap-x-2">
            {state === 'collapsed' && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <ArtifactsSidebarTrigger icon={<PanelLeftOpen />} />
                </TooltipTrigger>
                <TooltipContent side="left">
                  <span>
                    Open Browser Sidebar{' '}
                    <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                      Ctrl + /
                    </kbd>
                  </span>
                </TooltipContent>
              </Tooltip>
            )}
          </div>

          {/* Browser title */}
          {/* <div className="flex flex-1 items-center gap-x-2">
              {metadata.favicon && (
                <img
                  src={metadata.favicon}
                  alt="Site favicon"
                  className="size-4"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
              <span className="text-wrap font-medium text-sm">
                {metadata.title || url || 'llml Browser'}
              </span>
            </div> */}

          {/* Browser collapse toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleVisibility}
                className="group size-8 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent align="end">
              <span>
                Close Browser{' '}
                <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                  Ctrl + B
                </kbd>
              </span>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Address bar */}
        {url && (
          <div className="flex items-center justify-between gap-x-2 border-b bg-background p-2">
            {/* Refetch button */}
            <Button variant="ghost" size="icon" className="group size-8">
              <RefreshCwIcon className="size-4 transition-all ease-out group-active:rotate-45" />
            </Button>

            {/* URL input */}
            <Input
              readOnly
              value={url}
              className="flex h-8 flex-1 items-center rounded-md bg-muted px-3 text-muted-foreground text-sm focus-visible:ring-0"
            />

            <Button variant="ghost" size="icon" className="size-8" asChild>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in new tab"
              >
                <ExternalLink className="size-4" />
              </a>
            </Button>
          </div>
        )}

        {/* Browser content */}
        <div className="flex-1 overflow-hidden">
          <BrowserContent activeUrl={activeUrl} />
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between border-t px-4 py-1 text-muted-foreground text-xs">
          <div>
            {browsePostResponse
              ? `Crawled in ${browsePostResponse.requestDuration || 'unknown time'}`
              : 'Ready'}
          </div>
          <div>
            {browsePostResponse?.successful.length || 0} successful,{' '}
            {browsePostResponse?.failed.length || 0} failed
          </div>
        </div>
      </div>
    </div>
  );
}
