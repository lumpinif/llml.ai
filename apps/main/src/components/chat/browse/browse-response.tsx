import { useArtifacts } from '@/components/artifacts/artifacts-context';
import { useArtifactsSidebar } from '@/components/artifacts/virtual-browser/artifacts-sidebar';
import { useVirtualBrowser } from '@/components/artifacts/virtual-browser/virtual-browser-context';
import type { BrowsePostResponse } from '@/types/browse/types';
import { Button } from '@llml/ui/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
import { ExternalLink } from 'lucide-react';

interface BrowseResponseProps {
  response: BrowsePostResponse;
}

export function BrowseResponse({ response }: BrowseResponseProps) {
  const { addBrowseResponse, setActiveUrl } = useVirtualBrowser();
  const { showArtifacts } = useArtifacts();
  const { state, setOpen } = useArtifactsSidebar();

  if (!response.successful && response?.failed?.length > 0) {
    return (
      <div className="space-y-2">
        {response.failed.map((failed) => (
          <Card key={failed.url} className="mb-2 border bg-background-subtle">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center text-base">
                <span className="mr-2 text-destructive">Failed to browse</span>
                <a
                  href={failed.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-primary underline-offset-4 hover:underline"
                >
                  {failed.url}
                  <ExternalLink className="ml-1 h-3 w-3" />
                </a>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{failed.error}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Add response to virtual browser context
  const handleViewInBrowser = (url: string) => {
    addBrowseResponse(url, response);
    setActiveUrl(url);
    if (state !== 'expanded') {
      setOpen(true);
    }
    showArtifacts();
  };

  return (
    <>
      {response.successful.map((res) => (
        <Card key={res.url} className="mb-2 border bg-background-subtle">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-base">
              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-primary underline-offset-4 hover:underline"
              >
                {res.data?.metadata?.title || res.url}
                <ExternalLink className="ml-1 h-3 w-3" />
              </a>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {res.data?.metadata?.description && (
              <CardDescription className="line-clamp-2">
                {res.data.metadata.description}
              </CardDescription>
            )}
          </CardContent>
          <CardFooter className="flex justify-between pt-2">
            <div className="text-muted-foreground text-xs">
              {new Date(res.completedTimestamp).toLocaleString()}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => handleViewInBrowser(res.url)}
            >
              View in Browser
            </Button>
          </CardFooter>
        </Card>
      ))}
    </>
  );
}
