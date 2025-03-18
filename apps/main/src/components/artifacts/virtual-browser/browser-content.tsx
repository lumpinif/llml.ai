import type { MapResponse } from '@/types/map/types';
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
import { useVirtualBrowser } from '../virtual-browser';

interface BrowserContentProps {
  activeUrl: string | null;
}

export function BrowserContent({ activeUrl }: BrowserContentProps) {
  const [activeTab, setActiveTab] = useState('content');
  const { browseResponses, mapResponses } = useVirtualBrowser();

  const browseResponse = activeUrl ? browseResponses[activeUrl] : null;
  const mapResponse = activeUrl
    ? (mapResponses[activeUrl] as MapResponse)
    : null;

  // Extract content from browse response
  const markdown = browseResponse?.successful?.[0]?.data?.markdown || '';
  const metadata = browseResponse?.successful?.[0]?.data?.metadata || {};

  // Extract content from map response
  const hasSiteMap = mapResponse?.status === 'success' && !!mapResponse.data;
  const siteMapData = hasSiteMap ? mapResponse.data : null;

  if (!activeUrl) {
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
      className="flex-1 overflow-hidden"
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
        {siteMapData?.metadata && (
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
                          <h5 className="font-medium text-xs mt-2">Internal</h5>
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
                      {siteMapData.skippedUrls.media?.images && (
                        <div>
                          <h5 className="font-medium text-xs mt-2">Images</h5>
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
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {siteMapData?.metadata && (
          <TabsContent
            value="metadata"
            className="p-4 focus-visible:outline-none focus-visible:ring-0"
          >
            <Card>
              <CardHeader className="py-4">
                <h3 className="font-medium text-sm">Page Metadata</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(siteMapData.metadata).map(([key, value]) => (
                    <div key={key}>
                      <h4 className="font-medium text-sm capitalize">{key}</h4>
                      {typeof value === 'string' ? (
                        key.toLowerCase().includes('image') ? (
                          <div className="mt-1">
                            <p className="text-sm break-all">{value}</p>
                            <div className="mt-2 max-w-xs">
                              <img
                                src={value}
                                alt={`${key} preview`}
                                className="max-h-32 object-contain rounded border border-border"
                                onError={(e) => {
                                  // Hide image on error
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm break-all">{value}</p>
                        )
                      ) : (
                        <pre className="text-xs bg-muted p-2 rounded mt-1 overflow-auto">
                          {JSON.stringify(value, null, 2)}
                        </pre>
                      )}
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
              <h3 className="font-medium text-sm">Raw Response Data</h3>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="browse" className="w-full">
                <TabsList>
                  <TabsTrigger value="browse">Browse Response</TabsTrigger>
                  {mapResponse && (
                    <TabsTrigger value="map">Map Response</TabsTrigger>
                  )}
                </TabsList>
                <TabsContent value="browse">
                  <pre className="overflow-x-auto whitespace-pre-wrap rounded-md p-4 text-xs">
                    {JSON.stringify(browseResponse, null, 2) ||
                      'No browse data available'}
                  </pre>
                </TabsContent>
                {mapResponse && (
                  <TabsContent value="map">
                    <pre className="overflow-x-auto whitespace-pre-wrap rounded-md p-4 text-xs">
                      {JSON.stringify(mapResponse, null, 2)}
                    </pre>
                  </TabsContent>
                )}
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        {browseResponse?.failed && browseResponse.failed.length > 0 && (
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
                  {browseResponse.failed.map((failure, index) => (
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
      </ScrollArea>
    </Tabs>
  );
}
