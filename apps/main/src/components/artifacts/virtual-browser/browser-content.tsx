import { MarkdownContent } from '@llml/ui/components/chat/markdown-content';
import { Card, CardContent, CardHeader } from '@llml/ui/components/ui/card';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@llml/ui/components/ui/tabs';
import { useState } from 'react';
import { useVirtualBrowser } from './virtual-browser-context';

interface BrowserContentProps {
  activeUrl: string | null;
}

export function BrowserContent({ activeUrl }: BrowserContentProps) {
  const [activeTab, setActiveTab] = useState('content');
  const { getNodeByUrl } = useVirtualBrowser();

  // Get the active node from the URL tree
  const activeNode = activeUrl ? getNodeByUrl(activeUrl) : undefined;

  // Extract content from browse response
  const browseResponse = activeNode?.browsePostResponse;
  const markdown = browseResponse?.successful?.[0]?.data?.markdown || '';
  const metadata = activeNode?.metadata || {};

  // Extract content from map response
  const mapResponse = activeNode?.mapPostResponse;
  const hasSiteMap = mapResponse?.status === 'success' && !!mapResponse.data;
  const siteMapData = hasSiteMap ? mapResponse.data : null;

  if (!activeUrl || !activeNode) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <h3 className="mb-4 font-medium text-lg">No content to display</h3>
        <p className="mb-6 text-muted-foreground">
          Select a URL from the sidebar to view its content.
        </p>
      </div>
    );
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={setActiveTab}
      className="flex h-full flex-col"
    >
      <TabsList className="w-fit bg-background">
        <TabsTrigger
          value="content"
          className="rounded-sm data-[state=active]:bg-accent"
        >
          Content
        </TabsTrigger>
        {hasSiteMap && (
          <TabsTrigger
            value="sitemap"
            className="rounded-sm data-[state=active]:bg-accent"
          >
            Site Map
          </TabsTrigger>
        )}
        {metadata && Object.keys(metadata).length > 0 && (
          <TabsTrigger
            value="metadata"
            className="rounded-sm data-[state=active]:bg-accent"
          >
            Metadata
          </TabsTrigger>
        )}
        <TabsTrigger
          value="raw"
          className="rounded-sm data-[state=active]:bg-accent"
        >
          Raw Data
        </TabsTrigger>
        {browseResponse?.failed && browseResponse.failed.length > 0 && (
          <TabsTrigger
            value="errors"
            className="rounded-sm data-[state=active]:bg-accent"
          >
            Errors ({browseResponse.failed.length})
          </TabsTrigger>
        )}
      </TabsList>

      <ScrollArea className="h-full flex-1">
        <TabsContent
          value="content"
          className="container flex size-full justify-center focus-visible:outline-none focus-visible:ring-0"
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
              No content available for this URL
            </div>
          )}
        </TabsContent>

        {hasSiteMap && (
          <TabsContent
            value="sitemap"
            className="p-4 focus-visible:outline-none focus-visible:ring-0"
          >
            <Card>
              <CardHeader className="py-4">
                <h3 className="font-medium text-sm">Site Map</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {siteMapData?.metadata?.title && (
                    <div>
                      <h4 className="font-medium text-sm">Title</h4>
                      <p className="text-sm">{siteMapData.metadata.title}</p>
                    </div>
                  )}

                  {siteMapData?.metadata?.description && (
                    <div>
                      <h4 className="font-medium text-sm">Description</h4>
                      <p className="text-sm">
                        {siteMapData.metadata.description}
                      </p>
                    </div>
                  )}

                  {siteMapData?.internal && siteMapData.internal.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm">Internal Links</h4>
                      <ul className="list-disc pl-5 text-sm">
                        {siteMapData.internal.map((link, index) => (
                          <li key={index} className="text-sm">
                            {link}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {siteMapData?.children && siteMapData.children.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm">Child Pages</h4>
                      <ul className="list-disc pl-5 text-sm">
                        {siteMapData.children.map((child, index) => (
                          <li key={index} className="text-sm">
                            {child.url || `Child ${index + 1}`}
                            {child.internal && child.internal.length > 0 && (
                              <ul className="list-disc pl-5 text-sm">
                                {child.internal.map((link, linkIndex) => (
                                  <li key={linkIndex} className="text-sm">
                                    {link}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {siteMapData?.skippedUrls && (
                    <div>
                      <h4 className="font-medium text-sm">Skipped URLs</h4>
                      {siteMapData.skippedUrls.internal && (
                        <div>
                          <h5 className="mt-2 font-medium text-xs">Internal</h5>
                          <ul className="list-disc pl-5 text-sm">
                            {siteMapData.skippedUrls.internal.map(
                              (item, index) => (
                                <li key={index} className="text-xs">
                                  {item.url}{' '}
                                  <span className="text-muted-foreground">
                                    ({item.reason})
                                  </span>
                                </li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                      {siteMapData.skippedUrls.external && (
                        <div>
                          <h5 className="mt-2 font-medium text-xs">External</h5>
                          <ul className="list-disc pl-5 text-sm">
                            {siteMapData.skippedUrls.external.map(
                              (item, index) => (
                                <li key={index} className="text-xs">
                                  {item.url}{' '}
                                  <span className="text-muted-foreground">
                                    ({item.reason})
                                  </span>
                                </li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                      {siteMapData.skippedUrls.media && (
                        <div>
                          <h5 className="mt-2 font-medium text-xs">Media</h5>
                          {siteMapData.skippedUrls.media.images && (
                            <div>
                              <h6 className="mt-1 font-medium text-xs">
                                Images
                              </h6>
                              <ul className="list-disc pl-5 text-sm">
                                {siteMapData.skippedUrls.media.images.map(
                                  (item, index) => (
                                    <li key={index} className="text-xs">
                                      {item.url}{' '}
                                      <span className="text-muted-foreground">
                                        ({item.reason})
                                      </span>
                                    </li>
                                  ),
                                )}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {metadata && Object.keys(metadata).length > 0 && (
          <TabsContent
            value="metadata"
            className="p-4 focus-visible:outline-none focus-visible:ring-0"
          >
            <Card>
              <CardHeader className="py-4">
                <h3 className="font-medium text-sm">Metadata</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(metadata).map(([key, value]) => (
                    <div key={key}>
                      <h4 className="font-medium text-sm">
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </h4>
                      <p className="text-wrap text-sm">
                        {typeof value === 'string'
                          ? value
                          : JSON.stringify(value, null, 2)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent
          value="raw"
          className="p-4 focus-visible:outline-none focus-visible:ring-0"
        >
          <Card>
            <CardHeader className="py-4">
              <h3 className="font-medium text-sm">Raw Data</h3>
            </CardHeader>
            <CardContent>
              <pre className="max-h-96 overflow-auto rounded-md bg-muted p-4 text-xs">
                {JSON.stringify(
                  {
                    url: activeUrl,
                    browseResponse,
                    mapResponse,
                    node: {
                      ...activeNode,
                      // Remove circular references
                      browsePostResponse: undefined,
                      mapResponse: undefined,
                    },
                  },
                  null,
                  2,
                )}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        {browseResponse?.failed && browseResponse.failed.length > 0 && (
          <TabsContent
            value="errors"
            className="p-4 focus-visible:outline-none focus-visible:ring-0"
          >
            <Card>
              <CardHeader className="py-4">
                <h3 className="font-medium text-sm">Errors</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {browseResponse.failed.map((error, index) => (
                    <div key={index} className="rounded-md bg-muted p-4">
                      <h4 className="font-medium text-sm">{error.url}</h4>
                      <p className="text-destructive text-sm">{error.error}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </ScrollArea>
    </Tabs>
  );
}
