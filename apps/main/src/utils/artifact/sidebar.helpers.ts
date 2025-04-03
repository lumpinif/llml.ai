import type { ArtifactSidebarItem } from '@/types/artifact/type';
import type { LinksTree } from '@llml-browser/types';

/**
 * Extracts a name from a URL based on its position in the tree
 * - Root domain: use domain name (e.g., "hono.dev")
 * - Single page without children: use last segment without domain (e.g., "llms-full.txt" or "somesinglepage")
 * - Other nodes: use last route segment (e.g., "docs", "api")
 *
 * @param url - The URL to extract a name from
 * @param isRoot - Whether this is the root node
 * @returns A user-friendly name for the node
 */
export function extractNodeName(url: string, isRoot = false): string {
  try {
    const urlObj = new URL(url);

    // For root domain, use the domain name
    if (isRoot) {
      return urlObj.hostname;
    }

    // Split the pathname by '/' and get non-empty segments
    const segments = urlObj.pathname.split('/').filter(Boolean);

    // If no path segments, return hostname
    if (segments.length === 0) {
      return urlObj.hostname;
    }

    // We know the last segment exists because segments.length > 0
    // TypeScript doesn't recognize this guarantee, so we handle it safely
    const lastIndex = segments.length - 1;
    const lastSegment = segments[lastIndex];

    // In the extremely unlikely case that lastSegment is undefined (which should never happen
    // since we checked segments.length > 0), we fall back to the hostname
    return lastSegment || urlObj.hostname;
  } catch (error) {
    // If URL parsing fails, try to extract something useful
    const parts = url.split('/').filter(Boolean);
    if (parts.length === 0) {
      return url;
    }

    // Similar safety check for the last part
    const lastIndex = parts.length - 1;
    const lastPart = parts[lastIndex];

    // Provide a fallback in case lastPart is somehow undefined
    return lastPart || url;
  }
}

/**
 * Converts a LinksTree to an ArtifactSidebarItem
 * This is necessary because LinksTree and ArtifactSidebarItem have different structures
 *
 * @param tree - The LinksTree to convert
 * @param isRoot - Whether this is the root node
 * @returns An ArtifactSidebarItem
 */
export function linksTreeToArtifactItem(
  tree: LinksTree | null | undefined,
  isRoot = false,
): ArtifactSidebarItem {
  if (!tree) {
    // Create a default item if tree is null or undefined
    return {
      id: 'unknown',
      name: 'Unknown',
      lastUpdated: new Date().toISOString(),
    };
  }

  // Determine if this node has children
  const hasChildren = !!(tree.children && tree.children.length > 0);

  // Create the base item with the URL and all available properties from LinksTree
  const item: ArtifactSidebarItem = {
    url: tree.url,
    // Extract a name from the URL
    name: extractNodeName(tree.url, isRoot),
    // Copy all available properties from LinksTree
    lastUpdated: tree.lastUpdated,
    lastVisited: tree.lastVisited,
    error: tree.error,
    metadata: tree.metadata,
    cleanedHtml: tree.cleanedHtml,
  };

  // Process children recursively if they exist
  if (tree.children && tree.children.length > 0) {
    item.children = tree.children.map((child) =>
      linksTreeToArtifactItem(child, false),
    );
  }

  return item;
}

/**
 * Merges a new tree into an existing list of trees
 * - Appends content ID to each node in the tree
 * - Adds count to the first node
 * - Adds name to each node based on its position in the tree
 * - Replaces any existing tree with the same root URL
 *
 * @param contentId - The content ID to append to each node
 * @param newTree - The new tree to merge
 * @param existingTrees - The existing list of trees
 * @param count - Optional count to add to the first node
 * @returns The updated list of trees
 */
export function mergeArtifactTree(
  contentId: string,
  newTree: LinksTree | null | undefined,
  existingTrees: ArtifactSidebarItem[],
  count?: number,
): ArtifactSidebarItem[] {
  // If the new tree is null or undefined, return the existing trees
  if (!newTree) {
    return existingTrees;
  }

  // Convert LinksTree to ArtifactSidebarItem
  const convertedTree = linksTreeToArtifactItem(newTree, true);

  // Deep clone the converted tree to avoid modifying the original
  const clonedTree = JSON.parse(
    JSON.stringify(convertedTree),
  ) as ArtifactSidebarItem;

  // Function to recursively append contentId and name to each node in the tree
  const processNode = (
    node: ArtifactSidebarItem,
    isRoot = false,
    depth = 0,
  ): void => {
    // Add contentId to the current node
    node.contentId = contentId;

    // Determine if the node has children
    const hasChildren = !!(node.children && node.children.length > 0);

    // Only set name if it's not already set
    if (!node.name) {
      // Case 1: Node has a URL - extract name from URL
      if (typeof node.url === 'string') {
        node.name = extractNodeName(node.url, isRoot);
      }
      // Case 2: Node has an ID but no URL - extract name from ID
      else if (typeof node.id === 'string') {
        // Try to extract a meaningful name from the ID
        // IDs might contain path-like information we can use
        const idParts = node.id.split('/').filter(Boolean);
        if (idParts.length > 0) {
          const lastPart = idParts[idParts.length - 1];
          node.name = lastPart || node.id;
        } else {
          node.name = node.id;
        }
      }
      // Case 3: Neither URL nor ID (should not happen based on type definition)
      // But we handle it just in case
      else {
        node.name = 'Untitled';
      }
    }

    // Process children recursively if they exist
    if (node.children && node.children.length > 0) {
      for (const child of node.children) {
        processNode(child, false, depth + 1);
      }
    }
  };

  // Process all nodes in the tree, marking the root node
  processNode(clonedTree, true);

  // Add count to the first node if provided
  if (typeof count === 'number') {
    clonedTree.count = count;
  }

  // Check if there's an existing tree with the same root URL
  const rootUrl = clonedTree.url;

  // If there's no URL, use the ID for matching or just add the tree
  if (typeof rootUrl !== 'string') {
    if (typeof clonedTree.id === 'string') {
      const existingIndex = existingTrees.findIndex(
        (tree) => tree.id === clonedTree.id,
      );
      if (existingIndex !== -1) {
        const updatedTrees = [...existingTrees];
        updatedTrees[existingIndex] = clonedTree;
        return updatedTrees;
      }
    }
    // No URL and no matching ID, just add the tree
    return [...existingTrees, clonedTree];
  }

  // Find by URL
  const existingIndex = existingTrees.findIndex((tree) => tree.url === rootUrl);

  // Create a new array to avoid mutating the original
  const updatedTrees = [...existingTrees];

  if (existingIndex !== -1) {
    // Replace the existing tree with the same root
    updatedTrees[existingIndex] = clonedTree;
  } else {
    // Add the new tree to the list
    updatedTrees.push(clonedTree);
  }

  return updatedTrees;
}
