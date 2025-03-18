'use client';

import type { BrowsePostResponse } from '@/types/llml-browser-types';
import type { MapResponse } from '@/types/map/types';
import { Button } from '@llml/ui/components/ui/button';
import { Input } from '@llml/ui/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { ExternalLink, PanelLeftOpen, RefreshCwIcon, X } from 'lucide-react';
import { createContext, useContext, useState } from 'react';
import { useArtifacts } from './artifacts-context';
import {
  ArtifactsSidebarTrigger,
  useArtifactsSidebar,
} from './virtual-browser/artifacts-sidebar';
import { BrowserContent } from './virtual-browser/browser-content';
import { BrowserSidebar } from './virtual-browser/browser-sidebar';

interface VirtualBrowserContextType {
  browseResponses: Record<string, BrowsePostResponse>;
  mapResponses: Record<string, MapResponse>;
  addBrowseResponse: (response: BrowsePostResponse) => void;
  addMapResponse: (response: MapResponse) => void;
  clearResponses: () => void;
  activeUrl: string | null;
  setActiveUrl: (url: string | null) => void;
}

const VirtualBrowserContext = createContext<
  VirtualBrowserContextType | undefined
>(undefined);

export function VirtualBrowserProvider({
  children,
}: { children: React.ReactNode }) {
  const [browseResponses, setBrowseResponses] = useState<
    Record<string, BrowsePostResponse>
  >({});
  const [mapResponses, setMapResponses] = useState<Record<string, MapResponse>>(
    {},
  );
  const [activeUrl, setActiveUrl] = useState<string | null>(null);

  const addBrowseResponse = (response: BrowsePostResponse) => {
    setBrowseResponses((prev) => {
      const url = response.successful?.[0]?.url || '';
      return {
        ...prev,
        [url as string]: response,
      };
    });
  };

  const addMapResponse = (response: MapResponse) => {
    if (response.status === 'success' && response.data?.url) {
      setMapResponses((prev) => {
        const url = response.data.url as string;
        return {
          ...prev,
          [url]: response,
        };
      });
    }
  };

  const clearResponses = () => {
    setBrowseResponses({});
    setMapResponses({});
    setActiveUrl(null);
  };

  return (
    <VirtualBrowserContext.Provider
      value={{
        browseResponses,
        mapResponses,
        addBrowseResponse,
        addMapResponse,
        clearResponses,
        activeUrl,
        setActiveUrl,
      }}
    >
      {children}
    </VirtualBrowserContext.Provider>
  );
}

export function useVirtualBrowser(): VirtualBrowserContextType {
  const context = useContext(VirtualBrowserContext);
  if (context === undefined) {
    throw new Error(
      'useVirtualBrowser must be used within a VirtualBrowserProvider',
    );
  }
  return context;
}

export function VirtualBrowser() {
  const { browseResponses, mapResponses, activeUrl } = useVirtualBrowser();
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
