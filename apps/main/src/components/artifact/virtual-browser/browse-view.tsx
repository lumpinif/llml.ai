import type { BrowseSuccessfulResponse } from '@/types/browse/types';
import { MarkdownContent } from '@llml/ui/components/chat/markdown-content';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import { Separator } from '@llml/ui/components/ui/separator';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@llml/ui/components/ui/tabs';
import { ExternalLink, FileText, Info } from 'lucide-react';
import { useState } from 'react';

interface BrowseViewProps {
  response: BrowseSuccessfulResponse;
}

export function BrowseView({ response }: BrowseViewProps) {
  const [activeTab, setActiveTab] = useState<string>('content');

  if (!response.data) {
    return (
      <Card className="m-4 border bg-background-subtle">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center text-base">
            <span className="mr-2 text-destructive">Failed to browse</span>
            <a
              href={response.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center text-primary underline-offset-4 hover:underline"
            >
              {response.url}
              <ExternalLink className="ml-1 h-3 w-3" />
            </a>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>{response.status}</CardDescription>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-lg">
            {response?.data?.metadata?.title || response.url}
          </h2>
          <a
            href={response.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
        <div className="text-muted-foreground text-xs">
          {new Date(response.completedTimestamp).toLocaleString()}
        </div>
      </div>

      <Tabs
        defaultValue="content"
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex h-full flex-col"
      >
        <div className="px-4">
          <TabsList className="h-10">
            <TabsTrigger value="content" className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              <span>Content</span>
            </TabsTrigger>
            <TabsTrigger value="metadata" className="flex items-center gap-1">
              <Info className="h-4 w-4" />
              <span>Metadata</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="content"
          className="flex-1 p-0 data-[state=active]:flex data-[state=active]:flex-col"
        >
          <ScrollArea className="flex-1 p-4">
            <div className="prose prose-sm dark:prose-invert max-w-none">
              {response.data.markdown ? (
                <MarkdownContent
                  id={response.url}
                  content={response.data.markdown}
                />
              ) : response.data.cleanedHtml ? (
                <div
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
                  dangerouslySetInnerHTML={{
                    __html: response.data.cleanedHtml,
                  }}
                />
              ) : (
                <div className="text-muted-foreground">
                  No content available
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent
          value="metadata"
          className="flex-1 p-0 data-[state=active]:flex data-[state=active]:flex-col"
        >
          <ScrollArea className="flex-1 p-4">
            {response.data.metadata ? (
              <div className="space-y-4">
                {response.data.metadata.title && (
                  <MetadataItem
                    label="Title"
                    value={response.data.metadata.title}
                  />
                )}
                {response.data.metadata.description && (
                  <MetadataItem
                    label="Description"
                    value={response.data.metadata.description}
                  />
                )}
                {response.data.metadata.language && (
                  <MetadataItem
                    label="Language"
                    value={response.data.metadata.language}
                  />
                )}
                {response.data.metadata.favicon && (
                  <MetadataItem
                    label="Favicon"
                    value={
                      <div className="flex items-center gap-2">
                        <img
                          src={response.data.metadata.favicon}
                          alt="Favicon"
                          className="h-4 w-4"
                        />
                        <a
                          href={response.data.metadata.favicon}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline-offset-4 hover:underline"
                        >
                          {response.data.metadata.favicon}
                        </a>
                      </div>
                    }
                  />
                )}
                {response.data.metadata.ogImage && (
                  <MetadataItem
                    label="OG Image"
                    value={
                      <div className="flex flex-col gap-2">
                        <img
                          src={response.data.metadata.ogImage}
                          alt="ogImage"
                          className="max-h-40 w-auto rounded-md object-contain"
                        />
                        <a
                          href={response.data.metadata.ogImage}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline-offset-4 hover:underline"
                        >
                          {response.data.metadata.ogImage}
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
      </Tabs>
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
