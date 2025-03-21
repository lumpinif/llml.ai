import { useArtifacts } from '@/components/artifacts/artifacts-context';
import { useArtifactsSidebar } from '@/components/artifacts/virtual-browser/artifacts-sidebar';
import { useVirtualBrowser } from '@/components/artifacts/virtual-browser/virtual-browser-context';
import type { LinkNode, MapPostResponse } from '@/types/map/types';
import { cleanUrl } from '@/utils/urls/url-utils';
import { Badge } from '@llml/ui/components/ui/badge';
import { Button } from '@llml/ui/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
import { ExternalLink, Map } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface MapResponseProps {
  response: MapPostResponse;
}

export function MapResponse({ response }: MapResponseProps) {
  const { addMapResponse, setActiveUrl } = useVirtualBrowser();
  const { showArtifacts } = useArtifacts();
  const { state, setOpen } = useArtifactsSidebar();
  const responseAddedRef = useRef(false);

  // Add response to virtual browser context automatically when component mounts
  useEffect(() => {
    // Only add the response once to prevent infinite loops
    if (
      !responseAddedRef.current &&
      response.status === 'success' &&
      response.data?.url
    ) {
      responseAddedRef.current = true;

      addMapResponse(response.data.url, response);

      // Only set the active URL on initial load
      const cleanedUrl = cleanUrl(response.data.url);
      setActiveUrl(cleanedUrl);

      if (state !== 'expanded') {
        setOpen(true);
      }
      showArtifacts();
    }
  }, [response, addMapResponse, setActiveUrl, showArtifacts, state, setOpen]);

  if (response.status === 'failed') {
    return (
      <Card className="mb-2 border bg-background-subtle">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center text-base">
            <span className="mr-2 text-destructive">Failed to map site</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>{response.error}</CardDescription>
        </CardContent>
        <CardFooter>
          <div className="text-muted-foreground text-xs">
            Request duration: {response.requestDuration}
          </div>
        </CardFooter>
      </Card>
    );
  }

  const linksCount = countLinks(response.data as LinkNode);
  const url = response.data?.url || '';
  const metadata = response.data.metadata;

  // Function to handle viewing in the browser
  const handleViewInBrowser = () => {
    if (url) {
      addMapResponse(url, response);

      // Clean the URL by removing hash fragments before setting as active
      const cleanedUrl = cleanUrl(url);
      setActiveUrl(cleanedUrl);

      if (state !== 'expanded') {
        setOpen(true);
      }
      showArtifacts();
    }
  };

  return (
    <Card className="mb-2 border bg-background-subtle">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center text-base">
          <Map className="mr-2 h-4 w-4" />
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center text-primary underline-offset-4 hover:underline"
            >
              {metadata?.title || url}
              <ExternalLink className="ml-1 h-3 w-3" />
            </a>
          ) : (
            <span>{metadata?.title || 'Site Map'}</span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {metadata?.description && (
          <CardDescription className="mb-2 line-clamp-2">
            {metadata?.description}
          </CardDescription>
        )}
        <div className="flex flex-wrap gap-2">
          {linksCount.internal > 0 && (
            <Badge variant="outline">
              {linksCount.internal} internal links
            </Badge>
          )}
          {linksCount.external > 0 && (
            <Badge variant="outline">
              {linksCount.external} external links
            </Badge>
          )}
          {linksCount.media > 0 && (
            <Badge variant="outline">{linksCount.media} media links</Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between pt-2">
        <div className="text-muted-foreground text-xs">
          Request duration: {response.requestDuration}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="text-xs"
          onClick={handleViewInBrowser}
        >
          View in Browser
        </Button>
      </CardFooter>
    </Card>
  );
}

// Helper function to count links in a LinkNode
function countLinks(node: LinkNode): {
  internal: number;
  external: number;
  media: number;
} {
  const counts = {
    internal: node?.internal?.length || 0,
    external: node?.external?.length || 0,
    media: 0,
  };

  // Count media links
  if (node?.media) {
    counts.media +=
      (node.media.images?.length || 0) +
      (node.media.videos?.length || 0) +
      (node.media.documents?.length || 0);
  }

  // Count links in children
  if (node?.children && node.children.length > 0) {
    for (const child of node.children) {
      const childCounts = countLinks(child);
      counts.internal += childCounts.internal;
      counts.external += childCounts.external;
      counts.media += childCounts.media;
    }
  }

  return counts;
}
