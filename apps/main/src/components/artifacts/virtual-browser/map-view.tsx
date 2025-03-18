import type { LinkNode, MapPostResponse } from '@/types/map/types';
import { Badge } from '@llml/ui/components/ui/badge';
import { Button } from '@llml/ui/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@llml/ui/components/ui/collapsible';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import { Separator } from '@llml/ui/components/ui/separator';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@llml/ui/components/ui/tabs';
import { cn } from '@llml/ui/lib/utils';
import { ExternalLink, FileText, Info, Link2, Map } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface MapViewProps {
  response: MapPostResponse;
}

export function MapView({ response }: MapViewProps) {
  const [activeTab, setActiveTab] = useState<string>('structure');

  if (response.status === 'failed') {
    return (
      <Card className="m-4 border bg-background-subtle">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center text-base">
            <span className="mr-2 text-destructive">Failed to map site</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>{response.error}</CardDescription>
        </CardContent>
      </Card>
    );
  }

  const siteMap = response.data;
  const url = siteMap.url;
  const linksCount = countLinks(siteMap);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b p-4">
        <div className="flex items-center gap-2">
          <Map className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-lg">
            {siteMap.metadata?.title || url || 'Site Map'}
          </h2>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
        <div className="text-muted-foreground text-xs">
          Request duration: {response.requestDuration}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b p-4">
        {linksCount.internal > 0 && (
          <Badge variant="outline" className="bg-primary/10">
            {linksCount.internal} internal links
          </Badge>
        )}
        {linksCount.external > 0 && (
          <Badge variant="outline" className="bg-secondary/10">
            {linksCount.external} external links
          </Badge>
        )}
        {linksCount.media > 0 && (
          <Badge variant="outline" className="bg-muted">
            {linksCount.media} media links
          </Badge>
        )}
      </div>

      <Tabs
        defaultValue="structure"
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex h-full flex-col"
      >
        <div className="border-b px-4">
          <TabsList className="h-10">
            <TabsTrigger value="structure" className="flex items-center gap-1">
              <Link2 className="h-4 w-4" />
              <span>Structure</span>
            </TabsTrigger>
            <TabsTrigger value="metadata" className="flex items-center gap-1">
              <Info className="h-4 w-4" />
              <span>Metadata</span>
            </TabsTrigger>
            {siteMap.metaFiles && (
              <TabsTrigger
                value="metafiles"
                className="flex items-center gap-1"
              >
                <FileText className="h-4 w-4" />
                <span>Meta Files</span>
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <TabsContent
          value="structure"
          className="flex-1 p-0 data-[state=active]:flex data-[state=active]:flex-col"
        >
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              <LinkNodeTree node={siteMap} isRoot />

              {siteMap.skippedUrls &&
                Object.keys(siteMap.skippedUrls).length > 0 && (
                  <Collapsible className="mt-6 rounded-md border">
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        className="flex w-full justify-between p-4"
                      >
                        <span className="font-medium">Skipped URLs</span>
                        <ChevronRight className="h-4 w-4 ui-open:rotate-90 transition-transform" />
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="px-4 pb-4">
                      <div className="space-y-4">
                        {siteMap.skippedUrls.internal &&
                          siteMap.skippedUrls.internal.length > 0 && (
                            <SkippedUrlsList
                              title="Internal"
                              urls={siteMap.skippedUrls.internal}
                            />
                          )}
                        {siteMap.skippedUrls.external &&
                          siteMap.skippedUrls.external.length > 0 && (
                            <SkippedUrlsList
                              title="External"
                              urls={siteMap.skippedUrls.external}
                            />
                          )}
                        {siteMap.skippedUrls.media && (
                          <>
                            {siteMap.skippedUrls.media.images &&
                              siteMap.skippedUrls.media.images.length > 0 && (
                                <SkippedUrlsList
                                  title="Images"
                                  urls={siteMap.skippedUrls.media.images}
                                />
                              )}
                            {siteMap.skippedUrls.media.videos &&
                              siteMap.skippedUrls.media.videos.length > 0 && (
                                <SkippedUrlsList
                                  title="Videos"
                                  urls={siteMap.skippedUrls.media.videos}
                                />
                              )}
                            {siteMap.skippedUrls.media.documents &&
                              siteMap.skippedUrls.media.documents.length >
                                0 && (
                                <SkippedUrlsList
                                  title="Documents"
                                  urls={siteMap.skippedUrls.media.documents}
                                />
                              )}
                          </>
                        )}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent
          value="metadata"
          className="flex-1 p-0 data-[state=active]:flex data-[state=active]:flex-col"
        >
          <ScrollArea className="flex-1 p-4">
            {siteMap.metadata ? (
              <div className="space-y-4">
                {siteMap.metadata.title && (
                  <MetadataItem label="Title" value={siteMap.metadata.title} />
                )}
                {siteMap.metadata.description && (
                  <MetadataItem
                    label="Description"
                    value={siteMap.metadata.description}
                  />
                )}
                {siteMap.metadata.language && (
                  <MetadataItem
                    label="Language"
                    value={siteMap.metadata.language}
                  />
                )}
                {siteMap.metadata.favicon && (
                  <MetadataItem
                    label="Favicon"
                    value={
                      <div className="flex items-center gap-2">
                        <img
                          src={siteMap.metadata.favicon}
                          alt="Favicon"
                          className="h-4 w-4"
                        />
                        <a
                          href={siteMap.metadata.favicon}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline-offset-4 hover:underline"
                        >
                          {siteMap.metadata.favicon}
                        </a>
                      </div>
                    }
                  />
                )}
              </div>
            ) : (
              <div className="text-muted-foreground">No metadata available</div>
            )}
          </ScrollArea>
        </TabsContent>

        {siteMap.metaFiles && (
          <TabsContent
            value="metafiles"
            className="flex-1 p-0 data-[state=active]:flex data-[state=active]:flex-col"
          >
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-6">
                {siteMap.metaFiles.robots && (
                  <div className="space-y-2">
                    <h3 className="font-medium text-lg">robots.txt</h3>
                    <pre className="overflow-x-auto rounded-md bg-muted p-4 text-sm">
                      {siteMap.metaFiles.robots}
                    </pre>
                  </div>
                )}
                {siteMap.metaFiles.sitemapXML && (
                  <div className="space-y-2">
                    <h3 className="font-medium text-lg">sitemap.xml</h3>
                    <pre className="overflow-x-auto rounded-md bg-muted p-4 text-sm">
                      {siteMap.metaFiles.sitemapXML}
                    </pre>
                  </div>
                )}
                {!siteMap.metaFiles.robots && !siteMap.metaFiles.sitemapXML && (
                  <div className="text-muted-foreground">
                    No meta files available
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

interface LinkNodeTreeProps {
  node: LinkNode;
  isRoot?: boolean;
  level?: number;
}

function LinkNodeTree({ node, isRoot = false, level = 0 }: LinkNodeTreeProps) {
  const [isOpen, setIsOpen] = useState(level < 1);
  const hasChildren = node.children && node.children.length > 0;
  const nodeUrl = node.url || '';

  // Format URL for display
  const displayUrl =
    isRoot && node.url ? node.url : nodeUrl.split('/').pop() || nodeUrl;

  return (
    <div className={cn('pl-4', !isRoot && 'border-border border-l')}>
      <div className="flex items-center py-1">
        {hasChildren && (
          <Button
            variant="ghost"
            size="icon"
            className="mr-1 h-6 w-6 p-0"
            onClick={() => setIsOpen(!isOpen)}
          >
            <ChevronRight
              className={cn(
                'h-4 w-4 transition-transform',
                isOpen && 'rotate-90',
              )}
            />
          </Button>
        )}
        {!hasChildren && <div className="w-7" />}

        {nodeUrl ? (
          <a
            href={nodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-primary underline-offset-4 hover:underline"
          >
            {displayUrl}
            <ExternalLink className="ml-1 h-3 w-3" />
          </a>
        ) : (
          <span className="text-muted-foreground">{displayUrl || 'Root'}</span>
        )}

        {node.error && (
          <Badge variant="destructive" className="ml-2 text-xs">
            Error: {node.error}
          </Badge>
        )}
      </div>

      {isOpen && hasChildren && (
        <div className="mt-1 space-y-1">
          {node.children?.map((child, index) => (
            <LinkNodeTree
              key={child.url || `child-${index}`}
              node={child}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface SkippedUrlsListProps {
  title: string;
  urls: Array<{ url: string; reason: string }>;
}

function SkippedUrlsList({ title, urls }: SkippedUrlsListProps) {
  return (
    <div className="space-y-2">
      <h3 className="font-medium text-sm">
        {title} ({urls.length})
      </h3>
      <div className="space-y-2 pl-4">
        {urls.map((item, index) => (
          <div key={`${item.url}-${index}`} className="text-sm">
            <div className="flex items-start">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline-offset-4 hover:underline"
              >
                {item.url}
              </a>
            </div>
            <div className="text-muted-foreground text-xs">
              Reason: {item.reason}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface MetadataItemProps {
  label: string;
  value: React.ReactNode;
}

function MetadataItem({ label, value }: MetadataItemProps) {
  return (
    <div className="space-y-1">
      <div className="font-medium text-muted-foreground text-xs">{label}</div>
      <div className="break-words">{value}</div>
      <Separator className="mt-2" />
    </div>
  );
}

// Helper function to count links in a LinkNode
function countLinks(node: LinkNode): {
  internal: number;
  external: number;
  media: number;
} {
  const counts = {
    internal: node.internal?.length || 0,
    external: node.external?.length || 0,
    media: 0,
  };

  // Count media links
  if (node.media) {
    counts.media +=
      (node.media.images?.length || 0) +
      (node.media.videos?.length || 0) +
      (node.media.documents?.length || 0);
  }

  // Count links in children
  if (node.children && node.children.length > 0) {
    for (const child of node.children) {
      const childCounts = countLinks(child);
      counts.internal += childCounts.internal;
      counts.external += childCounts.external;
      counts.media += childCounts.media;
    }
  }

  return counts;
}
