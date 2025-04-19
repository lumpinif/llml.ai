import type { PageMetadata, Tree } from '@llml-browser/types';
import type {
  Json,
  LinksTreesDB,
  LinksTreesDBInsert,
} from '@llml/supabase/types';

/**
 * Sorts node children to ensure folders (nodes with children) appear before leaf nodes
 * This implements a VS Code-like folder-first display
 * @param children The array of LinksTree nodes to sort
 * @param folderFirst Whether to group folders before leaf nodes
 * @param linksOrder How to order links within each folder: 'page' or 'alphabetical'
 * @returns The sorted array with folders first, then leaf nodes
 */
export function sortNodeChildren(
  children: Tree[],
  folderFirst = true,
  linksOrder: 'page' | 'alphabetical' = 'page',
): Tree[] {
  if (!children || children.length <= 1) {
    return children;
  }

  // Non-folder-first behavior
  if (!folderFirst) {
    if (linksOrder === 'alphabetical') {
      // Simple alphabetical sort by last path segment
      const cmp = (a: Tree, b: Tree) => {
        const seg = (n: Tree) =>
          n.url
            ? new URL(n.url).pathname.split('/').filter(Boolean).pop() || ''
            : '';
        return seg(a).localeCompare(seg(b));
      };
      return [...children].sort(cmp);
    }
    return children;
  }

  // Folder-first grouping
  const folders = children.filter((c) =>
    Boolean(c.children && c.children.length > 0),
  );
  const leaves = children.filter((c) => !(c.children && c.children.length > 0));

  if (linksOrder === 'alphabetical') {
    const cmp = (a: Tree, b: Tree) => {
      const seg = (n: Tree) =>
        n.url
          ? new URL(n.url).pathname.split('/').filter(Boolean).pop() || ''
          : '';
      return seg(a).localeCompare(seg(b));
    };
    folders.sort(cmp);
    leaves.sort(cmp);
  }

  return [...folders, ...leaves];
}

/**
 * Merge two LinksTreesDB nodes recursively by normalized URL.
 * Preserves existing tree data and only updates with new data when available.
 * @param existingTree The existing tree to merge into (will be preserved)
 * @param newTree The new tree to merge from (only adds new nodes or updates existing ones)
 * @param options Optional configuration for merging behavior
 * @returns Merged tree or undefined if both inputs are undefined
 */
export function mergeLinksTreeForDB({
  existingTree,
  newTree,
  options = {},
}: {
  existingTree: LinksTreesDB | undefined;
  newTree: LinksTreesDBInsert | undefined;
  options?: {
    folderFirst?: boolean;
    linksOrder?: 'page' | 'alphabetical';
    targetUrl?: string; // URL that was scraped in the new tree
  };
}): LinksTreesDBInsert | undefined {
  // Handle base cases
  if (!existingTree) return newTree;
  if (!newTree) return existingTree;

  const { folderFirst = true, linksOrder = 'page', targetUrl } = options;

  // Helper function to merge metadata
  function mergeMetadata(
    existingMeta: Json | null,
    newMeta: Json | null,
    nodeUrl: string,
  ): Json | null {
    if (!existingMeta) return newMeta;
    if (!newMeta) return existingMeta;

    // Convert Json to PageMetadata for easier handling
    const existingMetadata = existingMeta as unknown as PageMetadata;
    const newMetadata = newMeta as unknown as PageMetadata;

    // Special handling for target URL - prefer new metadata
    if (targetUrl && nodeUrl === targetUrl) {
      return {
        ...existingMetadata,
        ...newMetadata,
      } as unknown as Json;
    }

    // For other nodes, preserve existing metadata unless new metadata has values
    return {
      ...existingMetadata,
      ...(newMetadata.favicon ? { favicon: newMetadata.favicon } : {}),
      ...(newMetadata.title ? { title: newMetadata.title } : {}),
      ...(newMetadata.description
        ? { description: newMetadata.description }
        : {}),
    } as unknown as Json;
  }

  // Helper function to safely get children array from Json
  function getChildrenArray(
    node: LinksTreesDB | LinksTreesDBInsert,
  ): LinksTreesDB[] {
    if (!node.children) return [];
    const children = node.children as unknown;
    return Array.isArray(children) ? (children as LinksTreesDB[]) : [];
  }

  // Helper function to safely merge extracted links
  function mergeExtractedLinks(
    existing: Json | null | undefined,
    newLinks: Json | null | undefined,
  ): Json | null {
    if (!existing) return newLinks || null;
    if (!newLinks) return existing;

    try {
      const existingLinks = existing as Record<string, unknown>;
      const newLinksRecord = newLinks as Record<string, unknown>;
      return { ...existingLinks, ...newLinksRecord } as Json;
    } catch (e) {
      console.error('Error merging extracted links:', e);
      return existing; // Fallback to existing links on error
    }
  }

  // Create merged tree with base properties
  const mergedTree: LinksTreesDBInsert = {
    // Start with existing tree properties
    ...existingTree,

    // Update with new data when available
    name:
      (newTree.name !== undefined ? newTree.name : null) || existingTree.name,
    rootUrl: existingTree.rootUrl || newTree.rootUrl || null,

    // Preserve database-specific fields
    id: existingTree.id,
    user_id: existingTree.user_id,
    created_at: existingTree.created_at,

    // Take the newer timestamps
    lastUpdated:
      (newTree.lastUpdated !== undefined ? newTree.lastUpdated : null) ||
      existingTree.lastUpdated,
    lastVisited:
      newTree.lastVisited &&
      (!existingTree.lastVisited ||
        new Date(newTree.lastVisited) > new Date(existingTree.lastVisited))
        ? newTree.lastVisited
        : existingTree.lastVisited,

    // Merge metadata
    metadata: mergeMetadata(
      existingTree.metadata,
      newTree.metadata || null,
      existingTree.url,
    ),

    // Merge other data
    extractedLinks: mergeExtractedLinks(
      existingTree.extractedLinks,
      newTree.extractedLinks,
    ),
    skippedUrls:
      (newTree.skippedUrls !== undefined ? newTree.skippedUrls : null) ||
      existingTree.skippedUrls,
    error: newTree.error !== undefined ? newTree.error : existingTree.error,

    // Children will be handled separately
    children: null,
  };

  // Handle children merging
  if (!existingTree.children && !newTree.children) {
    // No children in either tree
    mergedTree.children = null;
  } else if (!existingTree.children) {
    // Only new tree has children
    mergedTree.children = newTree.children;
  } else if (!newTree.children) {
    // Only existing tree has children
    mergedTree.children = existingTree.children;
  } else {
    // Both trees have children - merge by URL
    const childrenMap = new Map<string, LinksTreesDB>();

    // Add existing children to map
    for (const child of getChildrenArray(existingTree)) {
      if (!child.url) continue;

      // Normalize URL for comparison
      const url = child.url;
      childrenMap.set(url, child);
    }

    // Add or merge new children
    for (const child of getChildrenArray(newTree)) {
      if (!child.url) continue;

      const url = child.url;

      if (childrenMap.has(url)) {
        // URL exists in both trees - merge recursively
        const existingChild = childrenMap.get(url);
        const mergedChild = mergeLinksTreeForDB({
          existingTree: existingChild,
          newTree: child,
          options,
        });

        if (mergedChild) {
          childrenMap.set(url, mergedChild as unknown as LinksTreesDB);
        }
      } else {
        // URL only exists in new tree - add it
        childrenMap.set(url, child);
      }
    }

    // Convert map to array
    let mergedChildren = Array.from(childrenMap.values());

    // Sort children if needed
    if (mergedChildren.length > 1) {
      // Helper function to adapt LinksTreesDB[] to Tree[] for sorting
      function adaptToTree(nodes: LinksTreesDB[]): Tree[] {
        return nodes.map((node) => ({
          ...node,
          rootUrl: node.rootUrl === null ? undefined : node.rootUrl,
          children:
            node.children === null
              ? undefined
              : (node.children as unknown as Tree[]),
        })) as Tree[];
      }

      const adaptedChildren = adaptToTree(mergedChildren);
      mergedChildren = sortNodeChildren(
        adaptedChildren,
        folderFirst,
        linksOrder,
      ) as unknown as LinksTreesDB[];
    }

    // Set merged children
    mergedTree.children =
      mergedChildren.length > 0 ? (mergedChildren as Json) : null;
  }

  // Calculate total URLs
  function countUrls(node: LinksTreesDBInsert): number {
    if (!node) {
      return 0;
    }

    // Count the current node
    let count = 1; // Count this node

    if (node.children) {
      const children = node.children as unknown;
      if (Array.isArray(children)) {
        for (const child of children as LinksTreesDBInsert[]) {
          count += countUrls(child);
        }
      }
    }

    return count;
  }

  // Update total URLs
  mergedTree.totalUrls = countUrls(mergedTree);

  return mergedTree;
}

/**
 * Counts the total number of nodes in a tree
 * @param node The tree node to count
 * @returns The total number of nodes in the tree (including the root)
 */
export function countTreeLinks(node: LinksTreesDBInsert | undefined): number {
  if (!node) return 0;

  let count = 1; // Count this node

  if (node.children) {
    const children = node.children as unknown;
    if (Array.isArray(children)) {
      for (const child of children as LinksTreesDBInsert[]) {
        count += countTreeLinks(child);
      }
    }
  }

  return count;
}
