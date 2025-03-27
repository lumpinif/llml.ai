'use client';

import { useArtifactContent } from '@/hooks/use-artifact-content';
import { useArtifactSidebarContent } from '@/hooks/use-artifact-sidebar-content';
import { artifactDefinitions } from '@/types/artifact/type';
import { Button } from '@llml/ui/components/ui/button';
import { Input } from '@llml/ui/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { ExternalLink, PanelLeftOpen, RefreshCwIcon, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useArtifactVisibility } from '../artifact-state.context';
import {
  ArtifactsSidebarTrigger,
  useArtifactsSidebar,
} from '../virtual-browser/artifacts-sidebar';
import { useVirtualBrowser } from '../virtual-browser/virtual-browser-context';
// import { BrowserContent } from './browser-content';
import { BrowserSidebar } from './browser.art.sidebar';

export function ArtifactBrowser() {
  const pathname = usePathname();
  const { browseResponses, activeUrl } = useVirtualBrowser();
  const { artifact, setArtifact, metadata, setMetadata } = useArtifactContent();
  const { artifactSidebar } = useArtifactSidebarContent();
  const { toggleVisibility } = useArtifactVisibility();
  const { state } = useArtifactsSidebar();

  const artifactDefinition = artifactDefinitions.find(
    (definition) => definition.kind === artifact.kind,
  );

  if (!artifactDefinition) {
    throw new Error('Artifact definition not found!');
  }

  useEffect(() => {
    if (artifact.contentId !== 'init') {
      if (artifactDefinition.initialize) {
        artifactDefinition.initialize({
          documentId: artifact.contentId,
          setMetadata,
        });
      }
    }
  }, [artifact.contentId, artifactDefinition, setMetadata]);

  // TODO: Consider a better way to show status data
  const browsePostResponse = browseResponses[activeUrl || ''];

  // TODO: Consider just using activeUrl || ''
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
        <div className="flex-1 overflow-y-auto p-4">
          {/* <BrowserContent activeUrl={activeUrl} /> */}
          <pre>Current pathname: {pathname}</pre>
          {/* <pre className="text-pretty">
            LinkNode: {JSON.stringify(artifact.content, null, 2)}
          </pre> */}
          <pre className="text-pretty">
            Sidebar: {JSON.stringify(artifactSidebar, null, 2)}
          </pre>
          {/* <artifactDefinition.content
            metadata={metadata}
            status={artifact.status}
            setMetadata={setMetadata}
            content={artifact.content}
          /> */}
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
