import { ChevronDown, ChevronRight, File, Folder } from 'lucide-react';
import * as React from 'react';
import { useCallback, useState } from 'react';

import { FillFlexParent } from '@/components/artifact/browser/fill-flex-parent';
import { useArtifactSidebarContent } from '@/hooks/use-artifact-sidebar-content';
import type { ArtifactSidebarItem } from '@/types/artifact/type';
import { Badge } from '@llml/ui/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { cn } from '@llml/ui/lib/utils';
import {
  type CursorProps,
  type NodeApi,
  type NodeRendererProps,
  Tree,
  type TreeApi,
} from 'react-arborist';
import {
  ArtifactsSidebar,
  ArtifactsSidebarContent,
  ArtifactsSidebarGroup,
  ArtifactsSidebarGroupContent,
  ArtifactsSidebarGroupLabel,
  ArtifactsSidebarMenu,
  ArtifactsSidebarRail,
  ArtifactsSidebarTrigger,
} from '../virtual-browser/artifacts-sidebar';

/**
 * Browser sidebar component that displays the URL tree
 */
export function BrowserSidebar({
  ...props
}: React.ComponentProps<typeof ArtifactsSidebar>) {
  const [tree, setTree] = useState<
    TreeApi<ArtifactSidebarItem> | null | undefined
  >(null);
  const { artifactSidebar } = useArtifactSidebarContent();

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
          <ArtifactsSidebarGroupContent className="mb-2 h-[calc(100vh-5rem)] overflow-y-auto overflow-x-hidden pb-4">
            <FillFlexParent className="overflow-hidden p-2">
              {({ width, height }) => (
                <ArtifactsSidebarMenu>
                  <Tree
                    indent={10}
                    rowHeight={34}
                    width={width}
                    height={height}
                    idAccessor={'url'}
                    renderCursor={Cursor}
                    data={artifactSidebar}
                    ref={(t) => setTree(t)}
                    childrenAccessor={'children'}
                    renderDragPreview={() => null}
                    rowClassName="rounded-md"
                    openByDefault={false}
                    disableDrag
                  >
                    {Node}
                  </Tree>
                </ArtifactsSidebarMenu>
              )}
            </FillFlexParent>
          </ArtifactsSidebarGroupContent>
        </ArtifactsSidebarGroup>
      </ArtifactsSidebarContent>
      <ArtifactsSidebarRail />
    </ArtifactsSidebar>
  );
}

function Node({
  tree,
  node,
  style,
  dragHandle,
  className,
}: NodeRendererProps<ArtifactSidebarItem> & { className?: string }) {
  const [lastClickTime, setLastClickTime] = useState<number>(0);
  const [lastClickedNodeId, setLastClickedNodeId] = useState<string | null>(
    null,
  );

  const handleNodeClick = useCallback(() => {
    const currentTime = new Date().getTime();
    const nodeId = node.id as string;

    if (node.isInternal) {
      // Require double-click for both opening and closing folders
      if (lastClickedNodeId === nodeId && currentTime - lastClickTime < 500) {
        // Double click detected (within 300ms), toggle the folder
        node.toggle();
      }
    } else if (node.isLeaf) {
      // For leaf nodes, select on single click
      node.select();
    }

    // Update last click time and node id
    setLastClickTime(currentTime);
    setLastClickedNodeId(nodeId);
  }, [node, lastClickTime, lastClickedNodeId]);

  return (
    // biome-ignore lint/nursery/noStaticElementInteractions: Using div with click handler for tree node interaction
    <div
      ref={dragHandle}
      style={style}
      className={cn(
        'flex h-full items-center gap-1 text-nowrap rounded-md text-sm transition-colors duration-200 ease-out hover:bg-muted/70 hover:text-primary',
        node.state.isLeaf && 'text-primary/70',
        node.state.isSelected && 'bg-primary/10 text-primary',
        node.state.isDragging && 'opacity-50',
        node.state.willReceiveDrop &&
          'border border-primary/50 border-dashed bg-primary/5 shadow-md',
        tree.dragDestinationParent?.isAncestorOf(node) &&
          tree.dragDestinationParent?.id !== tree.dragNode?.parent?.id &&
          `rounded-none bg-muted transition-opacity duration-200 ease-out dark:bg-muted/30`,
        className,
      )}
      onClick={handleNodeClick}
    >
      <FolderArrow node={node} className="shrink-0" />

      <div
        className={cn(
          'flex w-full items-center justify-between',
          node.state.isLeaf && 'ml-3',
        )}
      >
        <div className="flex items-center gap-x-1">
          {node.isLeaf ? (
            <File className="size-4 shrink-0" />
          ) : node.data.metadata?.favicon &&
            typeof node.data.metadata.favicon === 'string' ? (
            <img
              className="size-4 shrink-0"
              src={node.data.metadata.favicon}
              alt={node.data.name}
            />
          ) : (
            <Folder className="size-4 shrink-0" />
          )}

          {node.isEditing ? <Input node={node} /> : node.data.name}
        </div>

        <div className="flex items-center gap-x-1">
          {node.data.count && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant={'secondary'}
                  className="px-1.5 text-muted-foreground"
                >
                  {node.data.count}
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="right">
                <span>{node.data.count} Links found</span>
              </TooltipContent>
            </Tooltip>
          )}
          {node.data.lastVisited &&
            node.data.lastVisited === node.data.lastUpdated && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="!bg-green-500 mr-1 size-2 rounded-full border" />
                </TooltipTrigger>
                <TooltipContent side="right">
                  <span>
                    Last visited:{' '}
                    {new Date(node.data.lastVisited).toLocaleTimeString()}
                  </span>
                </TooltipContent>
              </Tooltip>
            )}
        </div>
      </div>
    </div>
  );
}

function Input({ node }: { node: NodeApi<ArtifactSidebarItem> }) {
  return (
    <input
      autoFocus
      type="text"
      defaultValue={node.data.name}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={() => node.reset()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') node.reset();
        if (e.key === 'Enter') node.submit(e.currentTarget.value);
      }}
    />
  );
}

function FolderArrow({
  node,
  className,
}: { node: NodeApi<ArtifactSidebarItem>; className?: string }) {
  if (node.isLeaf) return <span />;
  return (
    <span className={cn('flex h-4 w-4 items-center justify-center', className)}>
      {node.isOpen ? (
        <ChevronDown className="size-4" />
      ) : (
        <ChevronRight className="size-4" />
      )}
    </span>
  );
}

function Cursor({
  top,
  left,
  className,
}: CursorProps & { className?: string; width?: number }) {
  return (
    <div
      style={{ top, left: left ? `${left - 50}px` : '' }}
      className={cn(
        `absolute h-0 w-full overflow-hidden border-muted-foreground/50 border-t-2 border-dotted`,
        className,
      )}
    />
  );
}
