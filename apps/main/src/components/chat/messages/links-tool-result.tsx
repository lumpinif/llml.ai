'use client';

import { useArtifactVisibility } from '@/components/artifact/artifact-state.context';
import { useArtifactContent } from '@/hooks/use-artifact-content';
import type { LinksPostResponse, LinksTree } from '@llml-browser/types';
import { Button } from '@llml/ui/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@llml/ui/components/ui/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@llml/ui/components/ui/drawer';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { useMediaQuery } from '@llml/ui/hooks/use-media-query';
import { cn } from '@llml/ui/lib/utils';
import equal from 'fast-deep-equal';
import {
  AppWindowMac,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FolderOpen,
  Link,
} from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';

interface LinksToolResultProps {
  result: {
    url?: string;
    content?: string;
    data?: LinksPostResponse;
  };
}

function LinksToolResultComponent({ result }: LinksToolResultProps) {
  const { artifact, setArtifact } = useArtifactContent();
  const { isVisible, showArtifact } = useArtifactVisibility();
  const { data } = result || {};

  // State for dialog/drawer
  const [open, setOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  // Get the media query result for responsive behavior
  const isDesktopQuery = useMediaQuery('(min-width: 768px)');

  // Use the query result only after mounting to prevent hydration mismatch
  const isDesktop = isMounted ? isDesktopQuery : true;

  // Set mounted state after component mounts
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleCardClick = useCallback(() => {
    setOpen(true);
  }, []);

  // Define all callback functions at the component top level
  const handleClick = useCallback(() => {
    if (!isVisible) {
      showArtifact();
      setOpen(false);
    }
    if (artifact.targetUrl !== data?.targetUrl) {
      setArtifact((currentArtifact) => ({
        ...currentArtifact,
        targetUrl: data?.targetUrl,
      }));
    }
  }, [isVisible, setOpen, showArtifact, setArtifact, artifact, data]);

  // Recursive function to render tree nodes
  const renderTreeNode = useCallback((node: LinksTree, level = 0) => {
    if (!node) return null;

    return (
      <div key={node.url} className="flex flex-col">
        <div
          className={cn(
            'flex items-center gap-2 rounded-md px-2 py-1 hover:bg-accent/50',
            level > 0 && 'ml-4',
          )}
        >
          {node.children && node.children.length > 0 ? (
            <FolderOpen className="size-4 text-muted-foreground" />
          ) : (
            <Link className="size-4 text-muted-foreground" />
          )}

          <div className="flex-1 truncate text-sm">
            {node.url ? (
              <a
                href={node.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                {node.name || new URL(node.url).pathname || node.url}
              </a>
            ) : (
              node.name || 'Unnamed'
            )}
          </div>

          {node.url && (
            <a
              href={node.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="size-3" />
            </a>
          )}
        </div>

        {node.children && node.children.length > 0 && (
          <div className="ml-3 border-border border-l-2 pl-2">
            {node.children.map((child) => renderTreeNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  }, []);

  // Handle copy to clipboard - copies the raw JSON data
  const handleCopy = useCallback(() => {
    if (!data) return;

    try {
      // Copy the entire data object as formatted JSON
      const jsonData = JSON.stringify(data, null, 2);
      navigator.clipboard.writeText(jsonData).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    } catch (error) {
      console.error('Failed to copy data:', error);
    }
  }, [data]);

  // Render a minimized version of the tree for the card preview
  const renderMinimizedTreeNode = useCallback(
    (
      node: LinksTree,
      level = 0,
      maxNodes = 3,
      maxLevel = 1,
    ): React.ReactNode => {
      if (!node || level > maxLevel) return null;

      return (
        <div key={node.url} className="flex flex-col">
          <div
            className={cn(
              'flex items-center gap-1 py-0.5 text-muted-foreground text-xs',
              level > 0 && 'ml-2',
            )}
          >
            {node.children && node.children.length > 0 ? (
              <FolderOpen className="size-3 text-muted-foreground" />
            ) : (
              <Link className="size-3 text-muted-foreground" />
            )}
            <div className="truncate">
              {node.name || (node.url ? new URL(node.url).pathname : 'Unnamed')}
            </div>
          </div>

          {node.children && node.children.length > 0 && level < maxLevel && (
            <div className="ml-2 border-border border-l pl-1">
              {node.children
                .slice(0, maxNodes)
                .map((child, idx) =>
                  renderMinimizedTreeNode(child, level + 1, maxNodes, maxLevel),
                )}
              {node.children.length > maxNodes && (
                <div className="ml-2 text-muted-foreground text-xs">
                  +{node.children.length - maxNodes} more...
                </div>
              )}
            </div>
          )}
        </div>
      );
    },
    [],
  );

  // Minimized tree preview for the card
  const minimizedTreePreview = useMemo(() => {
    if (!data?.success || !data.tree) return null;

    return (
      <div className="mt-2 flex flex-col gap-1 pt-1">
        {renderMinimizedTreeNode(data.tree)}
        {data.tree.children && data.tree.children.length > 3 && (
          <div className="text-muted-foreground text-xs">
            +{data.tree.children.length - 3} more...
          </div>
        )}
      </div>
    );
  }, [data, renderMinimizedTreeNode]);

  // Render the full tree content for the modal
  const treeContent = useMemo(() => {
    if (!data?.success || !data.tree) {
      return (
        <div className="flex flex-col items-center justify-center p-4">
          <p className="text-muted-foreground">No site map available</p>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-2">{renderTreeNode(data.tree)}</div>
    );
  }, [data, renderTreeNode]);

  // Create separate components for desktop and mobile views - moved to top level to avoid conditional hooks
  const DesktopModal = useMemo(() => {
    if (!data?.success) return null;

    const modalTitle =
      data.tree?.metadata?.title || data.targetUrl || 'Unknown URL';
    const modalExecutionTime = data.executionTime;
    const modalTimestamp = data.timestamp;

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[80vh] overflow-hidden sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle className="text-muted-foreground text-xs">
              Site Map
            </DialogTitle>
          </DialogHeader>
          <DialogHeader className="flex flex-row items-start justify-between py-4">
            <div className="flex cursor-default flex-col gap-y-1">
              <DialogDescription className="text-xs">
                {data.tree?.totalUrls && `${data.tree.totalUrls} pages found`}
              </DialogDescription>
              <DialogTitle>{modalTitle}</DialogTitle>
              <DialogTitle className="text-muted-foreground text-sm">
                {data.targetUrl}
              </DialogTitle>
            </div>
            <div className="flex h-full items-center">
              <Button
                size="sm"
                variant="ghost"
                onClick={handleClick}
                className="ml-auto rounded-full"
                title="Open in LLML browser"
              >
                Open in LLML browser
                <AppWindowMac className="size-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCopy}
                className="ml-auto rounded-full"
                title="Copy tree to clipboard"
              >
                {copied ? (
                  <>
                    <span className="select-none text-green-500 text-xs">
                      Copied
                    </span>
                    <Check className="size-4 text-green-500" />
                  </>
                ) : (
                  <>
                    <span className="select-none text-muted-foreground text-xs">
                      Copy tree data
                    </span>
                    <Copy className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </DialogHeader>
          <ScrollArea className="h-[60vh] pr-4">
            {/* Additional metadata */}
            <div className="mb-4 flex flex-col gap-2 px-2">
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {modalExecutionTime && (
                  <div className="flex items-center gap-1 text-muted-foreground text-xs">
                    <Clock className="size-3" />
                    <span>{modalExecutionTime}</span>
                  </div>
                )}
                {modalTimestamp && (
                  <p className="text-muted-foreground text-xs">
                    {new Date(modalTimestamp).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
            {treeContent}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    );
  }, [open, setOpen, data, handleClick, handleCopy, copied, treeContent]);

  const MobileModal = useMemo(() => {
    if (!data?.success) return null;

    const modalTitle =
      data.tree?.metadata?.title || data.targetUrl || 'Unknown URL';
    const modalExecutionTime = data.executionTime;
    const modalTimestamp = data.timestamp;

    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="max-h-[80vh]">
          <DrawerHeader>
            <DrawerTitle>{modalTitle}</DrawerTitle>
            <DrawerDescription>
              {data.tree?.totalUrls && `${data.tree.totalUrls} pages found`}
            </DrawerDescription>
            <div className="flex w-full justify-between">
              <Button
                size="sm"
                variant="ghost"
                onClick={handleClick}
                className="rounded-full"
                title="Open in LLML browser"
              >
                Open in LLML browser
                <AppWindowMac className="size-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCopy}
                className="ml-auto rounded-full"
                title="Copy tree to clipboard"
              >
                {copied ? (
                  <>
                    <span className="select-none text-green-500 text-xs">
                      Copied
                    </span>
                    <Check className="size-4 text-green-500" />
                  </>
                ) : (
                  <>
                    <span className="select-none text-muted-foreground text-xs">
                      Copy tree data
                    </span>
                    <Copy className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </DrawerHeader>
          <ScrollArea className="h-[50vh] px-4">
            {/* Additional metadata */}
            <div className="mb-4 flex flex-col gap-2 px-2">
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {modalExecutionTime && (
                  <div className="flex items-center gap-1 text-muted-foreground text-xs">
                    <Clock className="size-3" />
                    <span>{modalExecutionTime}</span>
                  </div>
                )}
                {modalTimestamp && (
                  <p className="text-muted-foreground text-xs">
                    {new Date(modalTimestamp).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
            {treeContent}
          </ScrollArea>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="outline">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }, [open, setOpen, data, handleClick, handleCopy, copied, treeContent]);

  // Early return for no data
  if (!data) {
    return (
      <Card className="w-full max-w-xl bg-background dark:border-none dark:shadow-top">
        <CardHeader className="flex flex-row items-center gap-2 pb-2">
          <CardTitle className="truncate font-semibold text-base">
            Error
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-muted-foreground text-sm">No data available</p>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (!data.success) {
    return (
      <Card className="w-full max-w-xl bg-background dark:border-none dark:shadow-top">
        <CardHeader className="flex flex-row items-center gap-2 pb-2">
          <CardTitle className="truncate font-semibold text-base">
            Error
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {data.error && (
            <p className="text-muted-foreground text-sm">{data.error}</p>
          )}
        </CardContent>
      </Card>
    );
  }

  // At this point, TypeScript knows data is a LinksPostSuccessResponse
  const url = data.targetUrl || result?.url;
  const title = url ? new URL(url).hostname : 'Site Map';
  const description = `${countLinks(data)} links found`;
  const metadata = data.metadata;
  const favicon = metadata?.favicon;
  const executionTime = data.executionTime;
  const timestamp = data.timestamp;

  // Count total links in the response
  function countLinks(data: LinksPostResponse & { success: true }): number {
    // If tree exists and totalUrls is provided, use it directly
    if (data.tree?.totalUrls) {
      return data.tree.totalUrls;
    }

    // Otherwise, count manually
    let count = 0;

    // Count extracted links
    if (data.extractedLinks) {
      if (data.extractedLinks.internal)
        count += data.extractedLinks.internal.length;
      if (data.extractedLinks.external)
        count += data.extractedLinks.external.length;

      // Count media links
      if (data.extractedLinks.media) {
        if (data.extractedLinks.media.images)
          count += data.extractedLinks.media.images.length;
        if (data.extractedLinks.media.videos)
          count += data.extractedLinks.media.videos.length;
        if (data.extractedLinks.media.documents)
          count += data.extractedLinks.media.documents.length;
      }
    }

    // If we still need to count tree nodes recursively
    if (data.tree && !data.tree.totalUrls) {
      count += countTreeNodes(data.tree);
    }

    return count;
  }

  // Recursively count nodes in the tree
  function countTreeNodes(node: LinksTree): number {
    if (!node) return 0;

    let count = 1; // Count this node

    // Count all children recursively
    if (node.children && node.children.length > 0) {
      for (const child of node.children) {
        count += countTreeNodes(child);
      }
    }

    return count;
  }

  return (
    <>
      {isDesktop ? DesktopModal : MobileModal}
      <Tooltip>
        <div className="space-y-2">
          <div className="text-muted-foreground text-xs">
            LLML Links tool result
          </div>
          <TooltipTrigger asChild>
            <Card
              title={url}
              onClick={handleCardClick}
              className="group/links w-full max-w-md cursor-pointer bg-transparent dark:border-none dark:shadow-top"
            >
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
                <div className="flex items-center gap-2">
                  {favicon ? (
                    <div className="size-8 overflow-hidden rounded-full">
                      <img
                        src={favicon}
                        alt="favicon"
                        className="aspect-square"
                      />
                    </div>
                  ) : (
                    <AppWindowMac className="size-5 text-muted-foreground" />
                  )}
                  <CardTitle className="truncate font-semibold text-base">
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground text-sm transition-colors hover:text-primary hover:underline"
                      >
                        {title}
                      </a>
                    ) : (
                      title
                    )}
                  </CardTitle>
                </div>
                {data.tree && (
                  <div className="flex items-center gap-0 text-muted-foreground text-xs">
                    {data.tree.totalUrls && (
                      <span className="ml-1 flex items-center gap-2">
                        <p className="font-semibold text-lg transition-colors duration-200 ease-out group-hover/links:text-foreground 2xl:text-xl">
                          {data.tree.totalUrls}
                        </p>
                        <Link className="size-3" />
                        {/* <p className="text-xs">pages</p> */}
                      </span>
                    )}
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-start gap-1">
                  {data.tree && (
                    <div className="flex flex-col gap-1">
                      {data.tree.lastUpdated && (
                        <p className="text-muted-foreground text-xs">
                          Last updated:{' '}
                          {new Date(data.tree.lastUpdated).toLocaleString()}
                        </p>
                      )}
                      {/* Minimized tree preview */}
                      {minimizedTreePreview}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TooltipTrigger>
        </div>
        <TooltipContent side="right" className="max-sm:hidden">
          Click to view site map
        </TooltipContent>
      </Tooltip>
    </>
  );
}

export const LinksToolResult = memo(
  LinksToolResultComponent,
  (prevProps, nextProps) => {
    // Only re-render if the result data has changed
    return equal(prevProps.result, nextProps.result);
  },
);
