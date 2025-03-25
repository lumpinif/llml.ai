import { ChevronRight, File, Folder, FolderOpen, Globe } from 'lucide-react';
import * as React from 'react';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@llml/ui/components/ui/collapsible';

import { useArtifactContent } from '@/hooks/use-artifact-content';
import type { URLNode } from '@/types/browser/types';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import {
  ArtifactsSidebar,
  ArtifactsSidebarContent,
  ArtifactsSidebarGroup,
  ArtifactsSidebarGroupContent,
  ArtifactsSidebarGroupLabel,
  ArtifactsSidebarMenu,
  ArtifactsSidebarMenuButton,
  ArtifactsSidebarMenuItem,
  ArtifactsSidebarMenuSub,
  ArtifactsSidebarRail,
  ArtifactsSidebarTrigger,
} from './artifacts-sidebar';
import { useVirtualBrowser } from './virtual-browser-context';

/**
 * Browser sidebar component that displays the URL tree
 */
export function BrowserSidebar({
  ...props
}: React.ComponentProps<typeof ArtifactsSidebar>) {
  const { urlTree } = useVirtualBrowser();
  const { artifact, metadata } = useArtifactContent();

  const links = metadata?.metadata?.internal;

  return (
    <ArtifactsSidebar {...props}>
      <ArtifactsSidebarContent className="bg-background">
        <ArtifactsSidebarGroup className="overflow-hidden px-0 pt-0">
          <ArtifactsSidebarGroupLabel className="sticky top-0 z-50 flex h-12 items-center justify-between rounded-none border-b bg-background/50 pr-0 backdrop-blur-md">
            <span className="select-none pl-2 font-medium text-xs">
              Browser
            </span>
            <Tooltip>
              <TooltipTrigger asChild>
                <ArtifactsSidebarTrigger />
              </TooltipTrigger>
              <TooltipContent side="left">
                <span>
                  Close Browser Sidebar{' '}
                  <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                    Ctrl + /
                  </kbd>
                </span>
              </TooltipContent>
            </Tooltip>
          </ArtifactsSidebarGroupLabel>
          <ArtifactsSidebarGroupContent className="mb-2 overflow-y-auto p-2 pb-4">
            <ArtifactsSidebarMenu>
              {Object.values(urlTree.domains).length > 0 ? (
                Object.values(urlTree.domains).map((domainNode) => (
                  <URLNodeItem key={domainNode.url} node={domainNode} />
                ))
              ) : (
                <div className="px-2 py-4 text-center text-muted-foreground text-sm">
                  No sidebar content
                </div>
              )}
            </ArtifactsSidebarMenu>
          </ArtifactsSidebarGroupContent>
        </ArtifactsSidebarGroup>
      </ArtifactsSidebarContent>
      <ArtifactsSidebarRail />
    </ArtifactsSidebar>
  );
}

interface URLNodeItemProps {
  node: URLNode;
}

/**
 * Renders a URL node in the tree
 */
function URLNodeItem({ node }: URLNodeItemProps) {
  const { activeUrl, setActiveUrl, toggleNodeExpansion } = useVirtualBrowser();

  const handleNodeClick = () => {
    if (activeUrl !== node.url) {
      setActiveUrl(node.url);
    }
  };

  const favicon = node.metadata?.favicon;
  const title = node.metadata?.title || node.name;

  return (
    <>
      <ArtifactsSidebarMenuItem>
        {node.type === 'folder' ? (
          <Collapsible
            className="group/collapsible [&[data-state=open]>button>svg:first-child]:rotate-90"
            open={node.isExpanded}
            onOpenChange={(isOpen) => {
              if (isOpen !== node.isExpanded && activeUrl === node.url) {
                toggleNodeExpansion(node.url);
              }
            }}
          >
            <CollapsibleTrigger asChild>
              <ArtifactsSidebarMenuButton
                title={title}
                onClick={handleNodeClick}
                isActive={activeUrl === node.url}
              >
                <ChevronRight className="transition-transform" />
                {node.depth === 0 && favicon ? (
                  <img className="size-4" src={favicon} alt="Favicon" />
                ) : node.depth === 0 ? (
                  <Globe className="size-4" />
                ) : node.isExpanded ? (
                  <FolderOpen className="size-4" />
                ) : (
                  <Folder className="size-4" />
                )}
                {node.name}
              </ArtifactsSidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ArtifactsSidebarMenuSub>
                {node.children.map((childNode) => (
                  <URLNodeItem key={childNode.url} node={childNode} />
                ))}
              </ArtifactsSidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        ) : (
          <ArtifactsSidebarMenuButton
            title={title}
            isActive={activeUrl === node.url}
            onClick={() => setActiveUrl(node.url)}
          >
            {favicon ? (
              <img className="size-4" src={favicon} alt="Favicon" />
            ) : node.segment === '' ? (
              <Globe className="size-4" />
            ) : (
              <File className="size-4" />
            )}
            {node.name}
          </ArtifactsSidebarMenuButton>
        )}
      </ArtifactsSidebarMenuItem>
    </>
  );
}
