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
import * as React from 'react';
import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { FillFlexParent } from '@/components/artifact/browser/fill-flex-parent';
import { useArtifactContent } from '@/hooks/use-artifact-content';

import {
  useBrowserOpenNodes,
  useBrowserSearch,
  useBrowserSelectedNode,
} from '@/hooks/use-browser-sidebar';
import { useBrowserTree } from '@/hooks/use-browser-tree';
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
import { usePathname, useRouter } from 'next/navigation';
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
} from '../artifacts-sidebar';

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
      return [];
    }

    // Find all LinksTrees that match any of the URLs for the current chat ID
    return initialUserLinksTrees.filter((tree) =>
      currentUrls.includes(tree.url),
    );
  }, [initialUserLinksTrees, chatIdUrlMap, currentChatId]);

  // Get sidebar data from the API
  const { data: sidebarData } = useLinksTrees({
    chat_id: currentChatId,
    user_id,
    initialData: filteredInitialLinksTrees,
  });

  const { artifact, setArtifact, setMetadata } = useArtifactContent();

  const router = useRouter();

  const [searchState, setSearchState] = useBrowserSearch();
  const [selectedNode, setSelectedNode] = useBrowserSelectedNode();
  const [initialOpenNodes, setInitialOpenNodes] = useBrowserOpenNodes();

  // Track the expand state locally without adding it to the URL
  const [treeExpandState, setTreeExpandState] = useState<
    'expanded' | 'collapsed'
  >(Object.keys(initialOpenNodes).length > 0 ? 'expanded' : 'collapsed');

  // Derived values from the search state
  const nodeSearch = searchState.content;
  const isSearchOpen = searchState.isOpen;

  // Get tree methods from the context
  const treeRef = useRef<TreeApi<LinksTreesDB> | undefined>(undefined);
  const { expandAll, collapseAll, selectNode } = useBrowserTree();

  // Effect to check if any nodes are open and update the expand state accordingly
  useEffect(() => {
    if (!treeRef.current) return;

    // Check if any nodes are open by iterating through visible nodes
    const hasOpenNodes = treeRef.current.visibleNodes.some(
      (node) => !node.isLeaf && node.isOpen,
    );

    setTreeExpandState(hasOpenNodes ? 'expanded' : 'collapsed');
  }, [sidebarData]);

  // Convert rem to pixels (1rem = 16px by default)
  const widthInPixels = useMemo(() => {
    // Extract numeric value from string (e.g., "31.9rem" -> 31.9)
    const remValue = Number.parseFloat(defaultWidth.replace('rem', ''));

    // Convert rem to pixels (1rem = 16px by default)
    return Math.round(remValue * 16);
  }, [defaultWidth]);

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

  // Handle node toggle events
  const handleNodeToggle = useCallback(() => {
    if (!treeRef.current) return;

    // Check if any nodes are open after the toggle
    const hasOpenNodes = treeRef.current.visibleNodes.some(
      (node) => !node.isLeaf && node.isOpen,
    );

    // Update local state
    setTreeExpandState(hasOpenNodes ? 'expanded' : 'collapsed');

    // Update URL state with the current open nodes
    const newOpenState: Record<string, boolean> = {};
    for (const node of treeRef.current.visibleNodes) {
      if (!node.isLeaf && node.isOpen) {
        newOpenState[node.id] = true;
      }
    }
    setInitialOpenNodes(newOpenState);
  }, [setInitialOpenNodes]);

  // Toggle all nodes open or closed using context API
  const toggleAllNodes = useCallback(() => {
    if (treeExpandState === 'expanded') {
      setTreeExpandState('collapsed');
      setInitialOpenNodes(null);
      collapseAll();
    } else {
      setTreeExpandState('expanded');
      expandAll();
    }
  }, [treeExpandState, setInitialOpenNodes, collapseAll, expandAll]);

  // Sync selection using context API
  useEffect(() => {
    if (selectedNode) {
      selectNode(selectedNode);
    }
  }, [selectedNode, selectNode]);

  const handleBrowserReset = useCallback(() => {
    setArtifact((currentArtifact) => ({
      ...currentArtifact,
      status: 'idle',
      kind: 'browser',
      targetUrl: undefined,
      title: undefined,
      description: undefined,
      cleanedHtml: undefined,
      markdown: undefined,
    }));
    setMetadata(null);
    clearSearch();
    setInitialOpenNodes({});
    setSelectedNode('');
    collapseAll();
    router.refresh();
  }, [
    setArtifact,
    setMetadata,
    setSelectedNode,
    setInitialOpenNodes,
    clearSearch,
    collapseAll,
    router,
  ]);

  return (
    <ArtifactsSidebar {...props}>
      <ArtifactsSidebarContent className="rounded-l-xl bg-background">
        <ArtifactsSidebarGroup className="overflow-hidden px-0 pt-0">
          <ArtifactsSidebarGroupLabel className="z-50 flex h-12 items-center justify-between rounded-none border-b pr-0 backdrop-blur-md">
            <button
              type="button"
              title="Reset Browser"
              onClick={handleBrowserReset}
              className="select-none pl-2 font-medium text-xs"
            >
              llml.ai Browser
            </button>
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
          <ArtifactsSidebarGroupContent className="h-[calc(100vh-10rem)] overflow-hidden px-2 pt-1 pb-8">
            {sidebarData && sidebarData?.length > 0 ? (
              !currentChatId ? (
                <ArtifactsSidebarGroupLabel className="mt-1 select-none text-muted-foreground">
                  All Browsed Links
                </ArtifactsSidebarGroupLabel>
              ) : (
                <ArtifactsSidebarGroupLabel className="mt-1 select-none text-muted-foreground">
                  Browsed Links for current chat
                </ArtifactsSidebarGroupLabel>
              )
            ) : artifact?.status === 'streaming' ? (
              <ArtifactsSidebarGroupLabel className="mt-1 select-none text-muted-foreground">
                Loading Browsed Links
              </ArtifactsSidebarGroupLabel>
            ) : (
              <ArtifactsSidebarGroupLabel className="mt-1 select-none text-muted-foreground">
                No Browsing history yet
              </ArtifactsSidebarGroupLabel>
            )}
            {/* Using FillFlexParent with default dimensions to prevent rendering issues */}
            <FillFlexParent
              defaultHeight={1225}
              defaultWidth={widthInPixels}
              className="size-full overflow-hidden pb-4"
            >
              {({ width, height }) => (
                <MemoizedTree
                  ref={treeRef}
                  width={width}
                  height={height}
                  data={sidebarData || []}
                  searchTerm={nodeSearch}
                  selection={selectedNode}
                  initialOpenState={initialOpenNodes}
                  onActivate={(node) => {
                    node.openParents();
                    setSelectedNode(node.data?.url || '');
                  }}
                  onClick={() => setSearchState({ isOpen: false })}
                  onToggle={handleNodeToggle}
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

  const router = useRouter();
  const { hasSelectedDescendant } = useBrowserTree();
  const { setArtifact, setMetadata } = useArtifactContent();
  const [_, setOpenNodes] = useBrowserOpenNodes();
  const [selectedNode, setSelectedNode] = useBrowserSelectedNode();

  // Add state to track if the dialog is open
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDelete = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (url) {
        if (
          hasSelectedDescendant(url) &&
          (selectedNode || selectedNode === url)
        ) {
          setSelectedNode('');
          setArtifact((prev) => ({
            ...prev,
            status: 'idle',
            targetUrl: undefined,
            markdown: undefined,
            rawHtml: undefined,
            cleanedHtml: undefined,
            error: undefined,
            title: undefined,
            description: undefined,
            content: undefined,
          }));
          setMetadata(null);
          setOpenNodes({});
          router.refresh();
        }
        removeUserLinksTrees({ url });
      }
      setIsDialogOpen(false);
    },
    [
      url,
      removeUserLinksTrees,
      hasSelectedDescendant,
      setSelectedNode,
      router,
      selectedNode,
      setArtifact,
      setMetadata,
      setOpenNodes,
    ],
  );

  if (!url || !isRoot) return null;

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <AlertDialogTrigger
        onClick={(e) => {
          e.stopPropagation();
          setIsDialogOpen(true);
        }}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              aria-label="Delete links tree"
              className="flex size-6 items-center justify-center rounded-sm hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </div>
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

// Memoized Tree component with ref forwarding to prevent infinite loops
const MemoizedTree = memo(
  forwardRef<
    TreeApi<LinksTreesDB> | undefined,
    {
      width: number;
      height: number;
      data: LinksTreesDB[];
      searchTerm: string;
      selection: string;
      initialOpenState: Record<string, boolean>;
      onActivate: (node: NodeApi<LinksTreesDB>) => void;
      onClick: () => void;
      onToggle: () => void;
      user_id: string;
      currentChatId?: string;
    }
  >(function MemoizedTree(
    {
      width,
      height,
      data,
      searchTerm,
      selection,
      initialOpenState,
      onActivate,
      onClick,
      onToggle,
      user_id,
      currentChatId,
    },
    ref,
  ) {
    const { setTreeApi } = useBrowserTree();

    // Set the tree API reference when the ref changes
    useEffect(() => {
      if (ref && typeof ref !== 'function') {
        // Use non-null assertion to handle the TypeScript error
        setTreeApi(ref.current || undefined);
      }
    }, [ref, setTreeApi]);

    const NodeRenderer = useCallback(
      (nodeProps: NodeRendererProps<LinksTreesDB>) => (
        <Node {...nodeProps} user_id={user_id} currentChatId={currentChatId} />
      ),
      [user_id, currentChatId],
    );

    return (
      <Tree
        disableDrag
        ref={ref}
        data={data}
        indent={12}
        rowHeight={34}
        width={width}
        height={height}
        idAccessor={'url'}
        renderCursor={Cursor}
        childrenAccessor={'children'}
        renderDragPreview={() => null}
        rowClassName="rounded-md group/row !ring-0 focus:outline-none focus:outline-0 focus:bg-muted focus:dark:bg-muted/50 my-1"
        searchTerm={searchTerm}
        initialOpenState={initialOpenState}
        openByDefault={false}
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
  }),
  (prevProps, nextProps) => {
    const prevOpenStateKeys = Object.keys(prevProps.initialOpenState);
    const nextOpenStateKeys = Object.keys(nextProps.initialOpenState);
    const openStateKeysEqual =
      prevOpenStateKeys.length === nextOpenStateKeys.length;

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
  const [selectedNode] = useBrowserSelectedNode();
  const { artifact, setArtifact, setMetadata } = useArtifactContent();
  // Add state to track if the row is being hovered
  const [isHovered, setIsHovered] = useState(false);
  const { hasSelectedDescendant } = useBrowserTree();

  // Extract node data properties to avoid deep object access in render
  const {
    url,
    name,
    rootUrl,
    totalUrls,
    lastUpdated,
    lastVisited,
    executionTime,
    metadata: metadataJson,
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

  useEffect(() => {
    // Run only when this node becomes selected AND matches the global selected node
    if (node.isSelected && selectedNode === url) {
      setArtifact((currentArtifact) => ({
        ...currentArtifact,
        status: 'idle',
        kind: 'browser',
        targetUrl: url,
        title: name || url,
      }));

      setMetadata({
        pageMetadata: metadata,
        extractedLinks,
        skippedUrls,
        isIframeAllowed: metadata?.isIframeAllowed || false,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.isSelected, selectedNode, url]);

  // Memoize the node click handler
  const handleNodeClick = useCallback(() => {
    if (node.isSelected) return;
    node.select();

    setArtifact((currentArtifact) => ({
      ...currentArtifact,
      status: 'idle',
      kind: 'browser',
      targetUrl: url,
      title: name || url,
    }));

    setMetadata({
      pageMetadata: metadata,
      extractedLinks,
      skippedUrls,
      isIframeAllowed: metadata?.isIframeAllowed || false,
    });
  }, [
    node,
    setArtifact,
    setMetadata,
    metadata,
    name,
    url,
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
      '!ring-0 !outline-none',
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
      artifact.status !== 'idle' && selectedNode === url && 'animate-pulse',
    );
  }, [node.state.isLeaf, artifact.status, selectedNode, url]);

  const nameClassName = useMemo(() => {
    return cn(
      'text-nowrap',
      node.isOpen && 'text-primary',
      node.state.isSelected && '!text-green-500',
      hasSelectedDescendant(url) && '!text-green-500',
      selectedNode === url && '!text-green-500',
      lastVisited && 'text-primary',
    );
  }, [
    selectedNode,
    url,
    lastVisited,
    node.isOpen,
    node.state.isSelected,
    hasSelectedDescendant,
  ]);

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
