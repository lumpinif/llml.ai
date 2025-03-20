import { Card, CardContent, CardHeader } from '@llml/ui/components/ui/card';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@llml/ui/components/ui/tabs';
import { AlertCircle, FileText, Map } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrowseView } from './browse-view';
import { MapView } from './map-view';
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
  const successfulBrowse = browseResponse?.successful?.[0];
  const failedBrowse = browseResponse?.failed?.[0];

  // Extract content from map response
  const mapResponse = activeNode?.mapPostResponse;
  const hasSiteMap = mapResponse?.status === 'success' && !!mapResponse.data;
  const cleanedHtml =
    mapResponse?.status === 'success' && mapResponse.data?.cleanedHtml;

  // Set default active tab based on available content
  useEffect(() => {
    if (successfulBrowse?.data) {
      setActiveTab('content');
    } else if (cleanedHtml) {
      setActiveTab('cleanedHtml');
    } else if (hasSiteMap) {
      setActiveTab('sitemap');
    } else if (browseResponse?.failed && browseResponse.failed.length > 0) {
      setActiveTab('errors');
    }
  }, [activeUrl, successfulBrowse, cleanedHtml, hasSiteMap, browseResponse]);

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
      <TabsList className="w-fit bg-background px-4 pt-2">
        {successfulBrowse?.data && (
          <TabsTrigger
            value="content"
            className="flex items-center gap-1 rounded-sm data-[state=active]:bg-accent"
          >
            <FileText className="h-4 w-4" />
            <span>Browse Content</span>
          </TabsTrigger>
        )}

        {cleanedHtml && (
          <TabsTrigger
            value="cleanedHtml"
            className="flex items-center gap-1 rounded-sm data-[state=active]:bg-accent"
          >
            <FileText className="h-4 w-4" />
            <span>HTML</span>
          </TabsTrigger>
        )}

        {hasSiteMap && (
          <TabsTrigger
            value="sitemap"
            className="flex items-center gap-1 rounded-sm data-[state=active]:bg-accent"
          >
            <Map className="h-4 w-4" />
            <span>Site Map</span>
          </TabsTrigger>
        )}
        {browseResponse?.failed && browseResponse.failed.length > 0 && (
          <TabsTrigger
            value="errors"
            className="flex items-center gap-1 rounded-sm data-[state=active]:bg-accent"
          >
            <AlertCircle className="h-4 w-4" />
            <span>Errors ({browseResponse.failed.length})</span>
          </TabsTrigger>
        )}
      </TabsList>

      <ScrollArea className="h-full flex-1 overflow-hidden">
        <div className="container">
          <TabsContent
            value="content"
            className="h-full data-[state=active]:flex data-[state=active]:flex-col"
          >
            {successfulBrowse ? (
              <BrowseView response={successfulBrowse} />
            ) : (
              <div className="flex h-40 items-center justify-center text-pretty text-muted-foreground">
                No content available for this URL
              </div>
            )}
          </TabsContent>

          {cleanedHtml && (
            <TabsContent
              value="cleanedHtml"
              className="h-full data-[state=active]:flex data-[state=active]:flex-col"
            >
              {/* TODO: USE BETTER WAY TO DISPLAY HTML */}
              {/* <iframe
                title="HTML"
                srcDoc={cleanedHtml}
                className="h-svh w-full"
              /> */}
              <div
                // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
                dangerouslySetInnerHTML={{ __html: cleanedHtml }}
                className="size-full"
              />
            </TabsContent>
          )}

          {hasSiteMap && (
            <TabsContent
              value="sitemap"
              className="h-full data-[state=active]:flex data-[state=active]:flex-col"
            >
              <MapView response={mapResponse} />
            </TabsContent>
          )}

          {browseResponse?.failed && browseResponse.failed.length > 0 && (
            <TabsContent
              value="errors"
              className="p-4 focus-visible:outline-none focus-visible:ring-0"
            >
              <div className="space-y-4">
                {browseResponse.failed.map((error, index) => (
                  <Card
                    key={index}
                    className="border-destructive/20 bg-destructive/5"
                  >
                    <CardHeader className="py-4">
                      <h3 className="font-medium text-destructive text-sm">
                        Error for {error.url}
                      </h3>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{error.error}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          )}
        </div>
      </ScrollArea>
    </Tabs>
  );
}
