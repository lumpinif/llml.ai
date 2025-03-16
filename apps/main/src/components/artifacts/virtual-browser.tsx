'use client';

import type { BrowsePostResponse } from '@/types/llml-browser-types';
import { MarkdownContent } from '@llml/ui/components/chat/markdown-content';
import { Button } from '@llml/ui/components/ui/button';
import { Card, CardContent, CardHeader } from '@llml/ui/components/ui/card';
import { Input } from '@llml/ui/components/ui/input';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@llml/ui/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { ExternalLink, PanelLeftOpen, RefreshCwIcon, X } from 'lucide-react';
import { createContext, useContext, useState } from 'react';
import { useArtifacts } from './artifacts-context';
import {
  ArtifactsSidebarInset,
  ArtifactsSidebarTrigger,
  useArtifactsSidebar,
} from './virtual-browser/artifacts-sidebar';
import { BrowserSidebar } from './virtual-browser/browser-sidebar';

interface BrowserMetadata {
  title?: string;
  favicon?: string;
}

interface VirtualBrowserContextType {
  browsePostResponse: BrowsePostResponse | null;
  setBrowsePostResponse: (data: BrowsePostResponse | null) => void;
  clearBrowsePostResponse: () => void;
}

const VirtualBrowserContext = createContext<
  VirtualBrowserContextType | undefined
>(undefined);

export function VirtualBrowserProvider({
  children,
}: { children: React.ReactNode }) {
  const [browsePostResponse, setBrowsePostResponse] =
    useState<BrowsePostResponse | null>(null);

  const clearBrowsePostResponse = () => {
    setBrowsePostResponse(null);
  };

  return (
    <VirtualBrowserContext.Provider
      value={{
        browsePostResponse,
        setBrowsePostResponse,
        clearBrowsePostResponse,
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

const dummyBrowsePostResponse: BrowsePostResponse = {
  requestDuration: '1.90s',
  successful: [
    {
      success: true,
      url: 'https://hono.dev',
      completedTimestamp: '2025-03-13T16:48:34.425Z',
      browserSessionId: 'd399653a-8bab-4af6-aa91-98e538c03c17',
      data: {
        markdown: `## HonoWeb application framework\n\nFast, lightweight, built on Web Standards. Support for any JavaScript runtime.\n\n![Hono](https://hono.dev/images/code.webp)\n\n🚀\n\n## Ultrafast & Lightweight\n\nThe router RegExpRouter is really fast. The hono/tiny preset is under 14kB. Using only Web Standard APIs.\n\n🌍\n\n## Multi-runtime\n\nWorks on Cloudflare, Fastly, Deno, Bun, AWS, or Node.js. The same code runs on all platforms.\n\n🔋\n\n## Batteries Included\n\nHono has built-in middleware, custom middleware, third-party middleware, and helpers. Batteries included.\n\n😃\n\n## Delightful DX\n\nSuper clean APIs. First-class TypeScript support. Now, we\'ve got "Types".`,
        metadata: {
          language: 'en-US',
          title: 'Hono - Web framework built on Web Standards',
          description:
            'Hono is a small, simple, and ultrafast web framework built on Web Standards. It works on Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Netlify, AWS Lambda, Lambda@Edge, and Node.js. Fast, but not only fast.',
          ogImage: 'https://hono.dev/images/hono-title.png',
          ogType: 'website',
          twitterImage: 'https://hono.dev/images/hono-title.png',
          twitterCard: 'summary_large_image',
          favicon: 'https://hono.dev/favicon.ico',
          ogDescription:
            'Hono is a small, simple, and ultrafast web framework built on Web Standards. It works on Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Netlify, AWS Lambda, Lambda@Edge, and Node.js. Fast, but not only fast.',
        },
      },
    },
  ],
  failed: [],
};

export function VirtualBrowser() {
  const [activeTab, setActiveTab] = useState('content');
  // const { browsePostResponse, setBrowsePostResponse, clearBrowsePostResponse } =
  //   useVirtualBrowser();
  const { toggleVisibility } = useArtifacts();
  const { state } = useArtifactsSidebar();

  const browsePostResponse = dummyBrowsePostResponse;

  // Extract metadata from the first successful crawl result
  const metadata: BrowserMetadata =
    browsePostResponse?.successful?.[0]?.data?.metadata || {};
  const markdown = browsePostResponse?.successful?.[0]?.data?.markdown || '';
  const url = browsePostResponse?.successful?.[0]?.url || '';

  return (
    <div className="flex h-full w-full">
      <BrowserSidebar />
      <ArtifactsSidebarInset>
        <Tabs
          defaultValue="content"
          value={activeTab}
          onValueChange={setActiveTab}
          className="relative flex h-full w-full flex-col overflow-hidden bg-background"
        >
          {/* Browser header */}
          <div className="flex items-center justify-between gap-x-2 border-b px-2 py-2">
            {/* Browser tabs triggers */}
            {browsePostResponse && (
              <div className="flex items-center gap-x-2">
                {state === 'collapsed' && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <ArtifactsSidebarTrigger icon={<PanelLeftOpen />} />
                    </TooltipTrigger>
                    <TooltipContent side="left">
                      <span>Open Browser Sidebar</span>
                    </TooltipContent>
                  </Tooltip>
                )}

                <TabsList className="w-fit bg-background">
                  <TabsTrigger
                    value="content"
                    className="rounded-sm data-[state=active]:bg-accent"
                  >
                    Markdown
                  </TabsTrigger>
                  <TabsTrigger
                    value="raw"
                    className="rounded-sm data-[state=active]:bg-accent"
                  >
                    Raw Data
                  </TabsTrigger>
                  {browsePostResponse?.failed &&
                    browsePostResponse.failed.length > 0 && (
                      <TabsTrigger value="errors">
                        Errors ({browsePostResponse.failed.length})
                      </TabsTrigger>
                    )}
                </TabsList>
              </div>
            )}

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
                  className="group h-8 w-8 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent align="end">
                <span>
                  Close Browser{' '}
                  <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                    Ctrl
                  </kbd>{' '}
                  <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                    B
                  </kbd>
                </span>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Address bar */}
          {url && (
            <div className="flex items-center justify-between gap-x-2 border-b bg-background px-2 py-2">
              {/* Refetch button */}

              <Button variant="ghost" size="icon" className="group h-8 w-8">
                <RefreshCwIcon className="h-4 w-4 transition-all ease-out group-active:rotate-[45deg]" />
              </Button>

              {/* URL input */}

              <Input
                readOnly
                value={url}
                className="flex h-8 flex-1 items-center rounded-md bg-muted px-3 text-muted-foreground text-sm focus-visible:ring-0"
              />

              <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open in new tab"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            </div>
          )}

          {!browsePostResponse && (
            <div className="flex h-full flex-col items-center justify-center p-8">
              <h3 className="mb-4 font-medium text-lg">
                No content to display
              </h3>
              <p className="mb-6 text-muted-foreground">
                Visit the URL preview page to crawl a website or ask llml
                chatbot to crawl.
              </p>
              <Button variant="default" className="w-full max-w-sm">
                Ask llml chatbot to browse
              </Button>
            </div>
          )}

          {/* Browser content */}
          <ScrollArea className="flex-1">
            <>
              <TabsContent
                value="content"
                className="container flex h-full w-full justify-center focus-visible:outline-none focus-visible:ring-0"
              >
                {markdown ? (
                  <div className="flex flex-col gap-2 py-10">
                    <MarkdownContent
                      content={markdown}
                      id="virtual-browser-content"
                    />
                  </div>
                ) : (
                  <div className="flex h-40 items-center justify-center text-pretty text-muted-foreground">
                    No markdown content available
                  </div>
                )}
              </TabsContent>
              <TabsContent
                value="raw"
                className="p-4 focus-visible:outline-none focus-visible:ring-0"
              >
                <Card>
                  <CardHeader className="py-4">
                    <h3 className="font-medium text-sm">Raw Response Data</h3>
                  </CardHeader>
                  <CardContent>
                    <pre className="overflow-x-auto whitespace-pre-wrap rounded-md p-4 text-xs">
                      {JSON.stringify(browsePostResponse, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              </TabsContent>
              {browsePostResponse?.failed &&
                browsePostResponse?.failed?.length > 0 && (
                  <TabsContent
                    value="errors"
                    className="p-4 focus-visible:outline-none focus-visible:ring-0"
                  >
                    <Card className="border-destructive/50">
                      <CardHeader className="py-2">
                        <h3 className="font-medium text-destructive text-sm">
                          Crawling Errors
                        </h3>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {browsePostResponse.failed.map((failure, index) => (
                            <li key={index} className="text-sm">
                              <div className="font-medium">{failure.url}</div>
                              <div className="mt-1 text-destructive text-xs">
                                {failure.error}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </TabsContent>
                )}
            </>
          </ScrollArea>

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
        </Tabs>
      </ArtifactsSidebarInset>
    </div>
  );
}
