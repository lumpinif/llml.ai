'use client';
import {
  ChevronRight,
  CopyMinus,
  CopyPlus,
  Folder,
  FolderOpen,
  Home,
  Link,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  parseAsBoolean,
  parseAsString,
  useQueryState,
  useQueryStates,
} from 'nuqs';
import * as React from 'react';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';

import { FillFlexParent } from '@/components/artifact/browser/fill-flex-parent';
import { useArtifactContent } from '@/hooks/use-artifact-content';

import { useLinksTrees } from '@/hooks/use-links-trees';
import type { PageMetadata } from '@llml-browser/types';
import type { LinksTreesDB } from '@llml/supabase/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@llml/ui/components/ui/alert-dialog';
import { Badge } from '@llml/ui/components/ui/badge';
import { Input } from '@llml/ui/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { cn } from '@llml/ui/lib/utils';
import { usePathname } from 'next/navigation';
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
  ArtifactsSidebarRail,
  ArtifactsSidebarTrigger,
  MIN_ART_SIDEBAR_WIDTH,
} from '../virtual-browser/artifacts-sidebar';

interface BrowserSidebarProps
  extends React.ComponentProps<typeof ArtifactsSidebar> {
  user_id?: string;
  currentChatId?: string;
  initialUserLinksTrees?: LinksTreesDB[];
  chatIdUrlMap?: Map<string, string[]>;
  defaultWidth?: string;
}

/**
 * Browser sidebar component that displays the URL tree
 */
export function BrowserSidebar({
  user_id,
  chatIdUrlMap,
  initialUserLinksTrees,
  currentChatId: currentChatIdProps,
  defaultWidth = MIN_ART_SIDEBAR_WIDTH,
  ...props
}: BrowserSidebarProps) {
  const currentPath = usePathname();
  // Extract chat ID from path like /chat/[id]
  const chatIdMatch = currentPath.match(/\/chat\/([^\/]+)/);
  const currentChatId = currentChatIdProps
    ? currentChatIdProps
    : chatIdMatch
      ? chatIdMatch[1]
      : undefined;

  const filteredInitialLinksTrees = useMemo(() => {
    if (!initialUserLinksTrees?.length || !chatIdUrlMap || !currentChatId) {
      return [];
    }

    // Get the URLs for the current chat ID
    const currentUrls = chatIdUrlMap.get(currentChatId);

    if (!currentUrls?.length) {
      return initialUserLinksTrees; // Return all trees if no URLs are mapped to this chat
    }

    // Find all LinksTrees that match any of the URLs for the current chat ID
    return initialUserLinksTrees.filter((tree) =>
      currentUrls.includes(tree.url),
    );
  }, [initialUserLinksTrees, chatIdUrlMap, currentChatId]);

  // Convert rem to pixels (1rem = 16px by default)
  const widthInPixels = useMemo(() => {
    // Extract numeric value from string (e.g., "31.9rem" -> 31.9)
    const remValue = Number.parseFloat(defaultWidth.replace('rem', ''));

    // Convert rem to pixels (1rem = 16px by default)
    return Math.round(remValue * 16);
  }, [defaultWidth]);

  const [tree, setTree] = useState<TreeApi<LinksTreesDB> | null | undefined>(
    null,
  );

  // Use useQueryStates to manage both search content and visibility in one hook
  const [searchState, setSearchState] = useQueryStates(
    {
      content: parseAsString.withDefault(''),
      isOpen: parseAsBoolean.withDefault(false),
    },
    {
      urlKeys: {
        content: 'bs-search',
        isOpen: 'bs-search-open',
      },
    },
  );

  // Derived values from the search state
  const nodeSearch = searchState.content;
  const isSearchOpen = searchState.isOpen;

  // Function to toggle search visibility
  const toggleSearch = useCallback(() => {
    setSearchState({
      isOpen: !isSearchOpen,
    });
  }, [isSearchOpen, setSearchState]);

  // Function to update search content
  const updateSearchContent = useCallback(
    (content: string) => {
      setSearchState({
        content,
        isOpen: true, // Always open when content is being updated
      });
    },
    [setSearchState],
  );

  // Function to clear search
  const clearSearch = useCallback(() => {
    setSearchState({
      content: '',
      isOpen: false,
    });
  }, [setSearchState]);

  const [selectedNode, setSelectedNode] = useQueryState('bs-selected', {
    defaultValue: '',
  });

  // Track which nodes are open using NUQS to persist in URL
  const [serializedOpenState, setSerializedOpenState] = useQueryState(
    'bs-open-nodes',
    {
      defaultValue: '{}',
    },
  );

  // Parse the serialized open state from URL
  const initialOpenState = useMemo<Record<string, boolean>>(() => {
    try {
      return JSON.parse(serializedOpenState);
    } catch (e) {
      return {};
    }
  }, [serializedOpenState]);

  // Function to update the open state in the URL
  const setInitialOpenState = useCallback(
    (newState: Record<string, boolean>) => {
      setSerializedOpenState(JSON.stringify(newState));
    },
    [setSerializedOpenState],
  );

  // Track the expand state locally without adding it to the URL
  const [treeExpandState, setTreeExpandState] = useState<
    'expanded' | 'collapsed'
  >(Object.keys(initialOpenState).length > 0 ? 'expanded' : 'collapsed');

  const { data: sidebarData } = useLinksTrees({
    chat_id: currentChatId,
    user_id,
    initialData: filteredInitialLinksTrees,
  });

  // Effect to check if any nodes are open and update the expand state accordingly
  useEffect(() => {
    if (!tree) return;

    // Check if any nodes are open by iterating through visible nodes
    const hasOpenNodes = tree.visibleNodes.some(
      (node) => !node.isLeaf && node.isOpen,
    );

    setTreeExpandState(hasOpenNodes ? 'expanded' : 'collapsed');
  }, [tree]);

  // Handle node toggle events
  const handleNodeToggle = useCallback(() => {
    if (!tree) return;

    // Check if any nodes are open after the toggle
    const hasOpenNodes = tree.visibleNodes.some(
      (node) => !node.isLeaf && node.isOpen,
    );

    // Update local state
    setTreeExpandState(hasOpenNodes ? 'expanded' : 'collapsed');

    // Update URL state with the current open nodes
    const newOpenState: Record<string, boolean> = {};
    for (const node of tree.visibleNodes) {
      if (!node.isLeaf && node.isOpen) {
        newOpenState[node.id] = true;
      }
    }
    setInitialOpenState(newOpenState);
  }, [tree, setInitialOpenState]);

  // Toggle all nodes open or closed
  const toggleAllNodes = useCallback(() => {
    if (!tree) return;

    if (treeExpandState === 'expanded') {
      // Update state first for immediate UI response
      setTreeExpandState('collapsed');
      // Update initialOpenState for next render
      setInitialOpenState({});
      // Then close all nodes
      tree.closeAll();
    } else {
      // Update state first for immediate UI response
      setTreeExpandState('expanded');

      // Create an initialOpenState with all non-leaf nodes set to open
      const newOpenState: Record<string, boolean> = {};
      for (const node of tree.visibleNodes) {
        if (!node.isLeaf) {
          newOpenState[node.id] = true;
        }
      }
      setInitialOpenState(newOpenState);

      // Then open all nodes
      tree.openAll();
    }
  }, [tree, treeExpandState, setInitialOpenState]);

  return (
    <ArtifactsSidebar {...props}>
      <ArtifactsSidebarContent className="bg-background">
        <ArtifactsSidebarGroup className="overflow-hidden px-0 pt-0">
          <ArtifactsSidebarGroupLabel className="z-50 flex h-12 items-center justify-between rounded-none border-b bg-background/50 pr-0 backdrop-blur-md">
            <span className="select-none pl-2 font-medium text-xs">
              Browser
            </span>
            {/* Actions */}
            <div className="flex items-center gap-x-3 pr-2">
              <Tooltip delayDuration={200}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={toggleSearch}
                    className={cn(
                      'font-medium text-xs transition-colors duration-200 ease-out hover:text-primary',
                      isSearchOpen && 'text-primary',
                    )}
                  >
                    <Search className="size-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="left">
                  <span>Search links</span>
                </TooltipContent>
              </Tooltip>

              <Tooltip delayDuration={200}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={toggleAllNodes}
                    className={cn(
                      'font-medium text-xs transition-colors duration-200 ease-out hover:text-primary',
                      treeExpandState === 'expanded' && 'text-primary',
                    )}
                  >
                    {treeExpandState === 'expanded' ? (
                      <CopyMinus className="size-4" />
                    ) : (
                      <CopyPlus className="size-4" />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <span>
                    {treeExpandState === 'expanded'
                      ? 'Collapse all'
                      : 'Expand all'}
                  </span>
                </TooltipContent>
              </Tooltip>

              <Tooltip delayDuration={200}>
                <TooltipTrigger asChild>
                  <ArtifactsSidebarTrigger className="size-fit" />
                </TooltipTrigger>
                <TooltipContent side="right">
                  <span>
                    Close Browser Sidebar{' '}
                    <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                      Ctrl + /
                    </kbd>
                  </span>
                </TooltipContent>
              </Tooltip>
            </div>
          </ArtifactsSidebarGroupLabel>
          {isSearchOpen && (
            <div className="flex h-12 items-center justify-between border-b pl-1 text-muted-foreground">
              <MemoizedSearchInput
                value={nodeSearch}
                onClear={clearSearch}
                onChange={(e) => updateSearchContent(e.target.value)}
              />
            </div>
          )}
          <ArtifactsSidebarGroupContent className="h-[calc(100vh-5rem)] overflow-hidden pt-1">
            {/* Using FillFlexParent with default dimensions to prevent rendering issues */}
            <FillFlexParent
              defaultHeight={1225}
              defaultWidth={widthInPixels}
              className="size-full overflow-hidden px-2"
            >
              {({ width, height }) => (
                <MemoizedTree
                  width={width}
                  height={height}
                  data={sidebarData || []}
                  searchTerm={nodeSearch}
                  selection={selectedNode}
                  initialOpenState={initialOpenState}
                  onActivate={(node) => setSelectedNode(node.data?.url || '')}
                  onClick={() => setSearchState({ isOpen: false })}
                  onToggle={handleNodeToggle}
                  setTree={setTree}
                  user_id={user_id || ''}
                  currentChatId={currentChatId}
                />
              )}
            </FillFlexParent>
          </ArtifactsSidebarGroupContent>
        </ArtifactsSidebarGroup>
      </ArtifactsSidebarContent>
      <ArtifactsSidebarRail />
    </ArtifactsSidebar>
  );
}

// Memoized search input component to prevent unnecessary re-renders
const MemoizedSearchInput = memo(function SearchInput({
  value,
  onChange,
  onClear,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
}) {
  // Create a ref for the input element to focus it
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Focus the input when the component mounts
  React.useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <div className="group/search relative w-full">
      <Input
        ref={inputRef}
        className="rounded-none border-none pr-8 outline-none focus-visible:ring-0"
        placeholder="Search..."
        value={value}
        onChange={onChange}
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          className="-translate-y-1/2 group-hover/search:-translate-x-2 absolute top-1/2 right-0 translate-x-full text-muted-foreground transition-transform duration-200 ease-out hover:text-foreground"
          aria-label="Clear search"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
});

// Memoized FolderArrow component to prevent unnecessary re-renders
const MemoizedFolderArrow = memo(function FolderArrow({
  node,
  className,
}: { node: NodeApi<LinksTreesDB>; className?: string }) {
  const handleToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      node.toggle();
    },
    [node],
  );

  if (node.isLeaf) {
    return null;
  }

  return (
    <button
      type="button"
      className={cn(
        'flex size-4 cursor-pointer items-center justify-center transition duration-200',
        node.isOpen ? 'rotate-90' : '',
        className,
      )}
      onClick={handleToggle}
    >
      <ChevronRight className="size-4" />
    </button>
  );
});

// Memoized StatusIndicator component to prevent unnecessary re-renders
const StatusIndicator = memo(function StatusIndicator({
  lastVisited,
  lastUpdated,
  isWithinLastTenMinutes,
}: {
  lastVisited: string | null | undefined;
  lastUpdated: string | null | undefined;
  isWithinLastTenMinutes: (dateStr: string | null | undefined) => boolean;
}) {
  // Priority 1: Show visited indicator if the node was visited recently
  if (lastVisited && isWithinLastTenMinutes(lastVisited)) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="!bg-green-500 mr-1 size-2 rounded-full border" />
        </TooltipTrigger>
        <TooltipContent side="right">
          <span>
            Last visited: {new Date(lastVisited).toLocaleTimeString()}
          </span>
        </TooltipContent>
      </Tooltip>
    );
  }

  // Priority 2: Show updated indicator if the node was updated recently
  if (lastUpdated && isWithinLastTenMinutes(lastUpdated)) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="!bg-yellow-500 mr-1 size-2 rounded-full border" />
        </TooltipTrigger>
        <TooltipContent side="right">
          <span>
            Last updated: {new Date(lastUpdated).toLocaleTimeString()}
          </span>
        </TooltipContent>
      </Tooltip>
    );
  }

  // No indicator if neither condition is met
  return null;
});

// Memoized LinksPerformanceIndicator component
const LinksPerformanceIndicator = memo(
  function LinksPerformanceIndicator({
    executionTime,
  }: {
    executionTime: string | null | undefined;
  }) {
    if (!executionTime) return null;

    // Extract the numeric value from the duration string
    const cleanedDuration = executionTime.replace(/[^0-9.]/g, '');
    const durationValue = Number.parseFloat(cleanedDuration);

    // Determine if the time is in seconds or milliseconds
    // Use regex to check for 's' that's not part of 'ms'
    const isSeconds = /\d+(\.\d+)?s(?![\w])/.test(executionTime);

    // Convert to milliseconds for consistent comparison
    const durationMs = isSeconds ? durationValue * 1000 : durationValue;

    // Determine color based on performance thresholds
    const getColorClass = () => {
      if (durationMs < 2000) return 'text-green-500'; // Fast
      if (durationMs < 8000) return 'text-yellow-500'; // Medium
      return 'text-red-500'; // Slow
    };

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            variant={'secondary'}
            className="flex items-center px-1.5 text-muted-foreground"
          >
            <span className={cn('text-xs', getColorClass())}>
              {executionTime}
            </span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>Execution time: {executionTime}</p>
        </TooltipContent>
      </Tooltip>
    );
  },
  // Custom equality function that recalculates when duration changes
  (prevProps, nextProps) => {
    // If both are null/undefined, they're equal
    if (!prevProps.executionTime && !nextProps.executionTime) return true;
    // If only one is null/undefined, they're not equal
    if (!prevProps.executionTime || !nextProps.executionTime) return false;
    // Compare the actual values
    return prevProps.executionTime === nextProps.executionTime;
  },
);

// Memoized LinksCountBadge component
const LinksCountBadge = memo(function LinksCountBadge({
  count,
}: { count?: number | null }) {
  if (!count || count < 2) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant={'secondary'} className="px-1.5 text-muted-foreground">
          {count}
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <span>{count} Links found</span>
      </TooltipContent>
    </Tooltip>
  );
});

// Memoized DeleteButton component
const DeleteButton = memo(function DeleteButton({
  url,
  user_id,
  currentChatId,
  isRoot,
}: {
  url: string;
  user_id: string;
  currentChatId?: string;
  isRoot?: boolean;
}) {
  const { removeUserLinksTrees } = useLinksTrees({
    chat_id: currentChatId,
    user_id,
  });

  // Add state to track if the dialog is open
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDelete = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (url) {
        removeUserLinksTrees({ url });
      }
      setIsDialogOpen(false);
    },
    [url, removeUserLinksTrees],
  );

  if (!url || !isRoot) return null;

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <AlertDialogTrigger>
        <Tooltip>
          <TooltipTrigger>
            <button
              type="button"
              className="flex h-6 w-6 items-center justify-center rounded-sm hover:bg-destructive/10 hover:text-destructive"
              aria-label="Delete links tree"
              onClick={(e) => {
                e.stopPropagation();
                setIsDialogOpen(true);
              }}
            >
              <Trash2 className="size-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <span>Delete links tree</span>
          </TooltipContent>
        </Tooltip>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete this
            links tree and remove all associated data from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="ring-0">Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
});

// Memoized Tree component to prevent unnecessary re-renders
const MemoizedTree = memo(
  function MemoizedTree({
    width,
    height,
    data,
    searchTerm,
    selection,
    initialOpenState,
    onActivate,
    onClick,
    onToggle,
    setTree,
    user_id,
    currentChatId,
  }: {
    width: number;
    height: number;
    data: LinksTreesDB[];
    searchTerm: string;
    selection: string;
    initialOpenState: Record<string, boolean>;
    onActivate: (node: NodeApi<LinksTreesDB>) => void;
    onClick: () => void;
    onToggle: () => void;
    setTree: React.Dispatch<
      React.SetStateAction<TreeApi<LinksTreesDB> | null | undefined>
    >;
    user_id: string;
    currentChatId?: string;
  }) {
    // Create a NodeRenderer that injects the user_id and currentChatId props
    const NodeRenderer = useCallback(
      (nodeProps: NodeRendererProps<LinksTreesDB>) => (
        <Node {...nodeProps} user_id={user_id} currentChatId={currentChatId} />
      ),
      [user_id, currentChatId],
    );

    return (
      <Tree
        indent={12}
        rowHeight={34}
        width={width}
        height={height}
        idAccessor={'url'}
        renderCursor={Cursor}
        data={data}
        ref={(t) => setTree(t)}
        childrenAccessor={'children'}
        renderDragPreview={() => null}
        rowClassName="rounded-md group/row"
        searchTerm={searchTerm}
        initialOpenState={initialOpenState}
        openByDefault={false}
        disableDrag
        disableMultiSelection
        overscanCount={8}
        selection={selection}
        onClick={onClick}
        onToggle={onToggle}
        onActivate={onActivate}
      >
        {NodeRenderer}
      </Tree>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison function to determine if the component should re-render

    // Deep comparison for initialOpenState
    const prevOpenStateKeys = Object.keys(prevProps.initialOpenState);
    const nextOpenStateKeys = Object.keys(nextProps.initialOpenState);

    // If the number of keys is different, they're not equal
    const openStateKeysEqual =
      prevOpenStateKeys.length === nextOpenStateKeys.length;

    // If keys count matches, check if all values match
    const openStateValuesEqual =
      openStateKeysEqual &&
      prevOpenStateKeys.every(
        (key) =>
          prevProps.initialOpenState[key] === nextProps.initialOpenState[key],
      );

    return (
      prevProps.width === nextProps.width &&
      prevProps.height === nextProps.height &&
      prevProps.data === nextProps.data &&
      prevProps.searchTerm === nextProps.searchTerm &&
      prevProps.selection === nextProps.selection &&
      prevProps.onActivate === nextProps.onActivate &&
      prevProps.onClick === nextProps.onClick &&
      prevProps.onToggle === nextProps.onToggle &&
      prevProps.setTree === nextProps.setTree &&
      openStateValuesEqual
    );
  },
);

// Main Node component, memoized to prevent unnecessary re-renders
const Node = memo(function Node({
  node,
  style,
  dragHandle,
  user_id,
  currentChatId,
}: NodeRendererProps<LinksTreesDB> & {
  user_id: string;
  currentChatId?: string;
}) {
  const { setArtifact, setMetadata } = useArtifactContent();
  // Add state to track if the row is being hovered
  const [isHovered, setIsHovered] = useState(false);

  // Extract node data properties to avoid deep object access in render
  const {
    url,
    name,
    view,
    rootUrl,
    totalUrls,
    lastUpdated,
    lastVisited,
    executionTime,
    metadata: metadataJson,
    // created_at,
    skippedUrls,
    extractedLinks,
  } = node.data;

  const metadata = metadataJson as PageMetadata;

  // Function to check if a date is within the last 10 minutes
  const isWithinLastTenMinutes = useCallback(
    (dateStr: string | null | undefined): boolean => {
      if (!dateStr) return false;

      const date = new Date(dateStr);
      const now = new Date();
      const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);

      return date > tenMinutesAgo;
    },
    [],
  );

  // Memoize the node click handler
  const handleNodeClick = useCallback(() => {
    if (node.isSelected) return;
    node.select();

    setArtifact((currentArtifact) => ({
      ...currentArtifact,
      view,
      targetUrl: url,
      kind: 'browser',
      title: name || url,
      status: 'idle',
    }));

    setMetadata({
      pageMetadata: metadata,
      extractedLinks,
      skippedUrls,
    });
  }, [
    node,
    setArtifact,
    setMetadata,
    metadata,
    name,
    url,
    view,
    extractedLinks,
    skippedUrls,
  ]);

  // Memoize the double-click handler
  const handleNodeDoubleClick = useCallback(() => {
    if (!node.isLeaf) {
      node.toggle();
    }
  }, [node]);

  // Memoize the class name calculation to avoid recalculating on every render
  const nodeClassName = useMemo(() => {
    return cn(
      'flex h-full items-center gap-1 text-nowrap rounded-md text-sm transition-colors duration-200 ease-out hover:bg-muted/70 hover:text-primary',
      node.state.isLeaf && 'text-primary/70',
      node.state.isSelected && 'bg-primary/10 text-primary',
      node.state.isDragging && 'opacity-50',
      node.state.willReceiveDrop && 'bg-primary/10',
    );
  }, [
    node.state.isLeaf,
    node.state.isSelected,
    node.state.isDragging,
    node.state.willReceiveDrop,
  ]);

  const isRoot = useMemo(() => {
    return Boolean(rootUrl) && rootUrl === url;
  }, [rootUrl, url]);

  // Determine if we should show a favicon
  const showFavicon = useMemo(() => {
    return isRoot && metadata?.favicon && typeof metadata?.favicon === 'string';
  }, [metadata?.favicon, isRoot]);

  // Memoize the inner div class name
  const innerDivClassName = useMemo(() => {
    return cn(
      'flex w-full items-center justify-between overflow-hidden',
      node.state.isLeaf && 'ml-5',
    );
  }, [node.state.isLeaf]);

  const nameClassName = useMemo(() => {
    return cn('text-nowrap', metadata && 'text-green-500');
  }, [metadata]);

  // Memoize the action buttons container class name
  const actionButtonsClassName = useMemo(() => {
    return cn(
      'flex items-center gap-x-1 transition-transform duration-200 ease-out',
      isHovered ? 'translate-x-0' : 'translate-x-full',
    );
  }, [isHovered]);

  return (
    // biome-ignore lint/nursery/noStaticElementInteractions: Using div with click handler for tree node interaction
    <div
      style={style}
      ref={dragHandle}
      className={nodeClassName}
      onClick={handleNodeClick}
      onDoubleClick={handleNodeDoubleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <MemoizedFolderArrow node={node} className="shrink-0" />

      <div className={innerDivClassName}>
        <div className="flex items-center gap-x-1">
          {showFavicon ? (
            <img
              className="size-4 shrink-0"
              src={metadata?.favicon}
              alt={name || ''}
            />
          ) : isRoot ? (
            <Home className="size-4 shrink-0" />
          ) : node.isLeaf ? (
            <Link className="size-4 shrink-0" />
          ) : node.isOpen ? (
            <FolderOpen className="size-4 shrink-0" />
          ) : (
            <Folder className="size-4 shrink-0 text-muted-foreground" />
          )}

          {node.isEditing ? (
            <NodeInput node={node} />
          ) : (
            <div className={nameClassName}>{name}</div>
          )}
        </div>

        <div className={actionButtonsClassName}>
          <LinksCountBadge count={totalUrls} />
          <LinksPerformanceIndicator executionTime={executionTime} />
          <StatusIndicator
            lastVisited={lastVisited}
            lastUpdated={lastUpdated}
            isWithinLastTenMinutes={isWithinLastTenMinutes}
          />
          <DeleteButton
            url={url}
            isRoot={isRoot}
            user_id={user_id}
            currentChatId={currentChatId}
          />
        </div>
      </div>
    </div>
  );
});

function NodeInput({ node }: { node: NodeApi<LinksTreesDB> }) {
  return (
    <input
      autoFocus
      type="text"
      defaultValue={node.data.name || ''}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={() => node.reset()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') node.reset();
        if (e.key === 'Enter') node.submit(e.currentTarget.value);
      }}
    />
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
