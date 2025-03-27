import { ChevronDown, ChevronRight, File, Folder } from 'lucide-react';
import * as React from 'react';
import { useState } from 'react';

import { FillFlexParent } from '@/components/artifact/browser/fill-flex-parent';
import { useArtifactSidebarContent } from '@/hooks/use-artifact-sidebar-content';
import type { ArtifactSidebarItem } from '@/types/artifact/type';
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

/* data sample */
const data: ArtifactSidebarItem[] = [
  {
    name: 'hono.dev',
    url: 'https://hono.dev',
    contentId: 'dbe7a9b4-f16d-46a6-ae93-5f6f91b952ce',
    children: [
      {
        name: 'hono.dev/docs',
        url: 'https://hono.dev/docs',
        contentId: 'dbe7a9b4-f16d-46a6-ae93-5f6f91b952ce',
      },
      {
        name: 'hono.dev/examples',
        url: 'https://hono.dev/examples',
        contentId: 'dbe7a9b4-f16d-46a6-ae93-5f6f91b952ce',
      },
    ],
  },
];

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
                    indent={14}
                    rowHeight={32}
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
  return (
    // biome-ignore lint/nursery/noStaticElementInteractions: <explanation>
    <div
      ref={dragHandle}
      style={style}
      className={cn(
        // Base styles
        'flex h-full items-center gap-2 text-nowrap rounded-md px-2 py-1 text-sm transition-colors duration-200 ease-out hover:bg-muted/80 hover:text-primary',
        // State-based styles
        node.state.isLeaf && 'text-primary/70',
        node.state.isSelected && 'bg-primary/10 font-medium text-primary',
        // node.state.isFocused && 'ring-1 ring-primary ring-offset-1',
        node.state.isDragging && 'opacity-50',
        node.state.willReceiveDrop &&
          'border border-primary/50 border-dashed bg-primary/5 shadow-md',
        // Allow custom classes to be passed in
        tree.dragDestinationParent?.isAncestorOf(node) &&
          tree.dragDestinationParent?.id !== tree.dragNode?.parent?.id &&
          `rounded-none bg-muted transition-opacity duration-200 ease-out dark:bg-muted/30`,
        className,
      )}
      onClick={() => node.isInternal && node.toggle()}
    >
      <FolderArrow node={node} className="ml-2 shrink-0" />
      {node.isLeaf ? (
        <File className="size-4 shrink-0" />
      ) : node.data.icon && typeof node.data.icon === 'string' ? (
        <img
          className="size-4 shrink-0"
          src={node.data.icon}
          alt={node.data.name}
        />
      ) : (
        <Folder className="size-4 shrink-0" />
      )}
      <span>{node.isEditing ? <Input node={node} /> : node.data.name}</span>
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
