import type { ArtifactSidebarItem } from '@/types/artifact/type';
import type { LinkPostSuccessResponse, LinksTree } from '@llml-browser/types';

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
 * Processes a LinkPostSuccessResponse into an ArtifactSidebarItem and merges it with existing sidebar items
 * - Adds contentId to each node in the tree
 * - Preserves the name property from LinksTree
 * - Adds count to the root node
 * - Replaces any existing tree with the same root URL or ID
 * - Handles responses without a tree structure by creating a root node
 *
 * @param contentId - The content ID to append to each node
 * @param response - The LinkPostSuccessResponse from the API
 * @param existingItems - The existing list of sidebar items
 * @param markdown - Optional markdown content to merge into the corresponding node
 * @returns The updated list of sidebar items
 */
export function processArtifactSidebar(
  contentId: string,
  response: LinkPostSuccessResponse,
  existingItems: ArtifactSidebarItem[],
  markdown?: { contentId: string; url: string; content: string },
): ArtifactSidebarItem[] {
  // Create a new array to avoid mutating the original
  const updatedItems = [...existingItems];

  // Handle responses without a tree structure
  if (!response.tree?.data) {
    // Extract the URL from the response if available
    const rootUrl = response.rootUrl;

    if (!rootUrl) {
      // If there's no URL information, we can't create a meaningful sidebar item
      return updatedItems;
    }

    // Create a root item from the response
    const {
      tree: _tree, // omit tree
      status: _status, // omit status
      ancestors: _ancestors, // omit ancestors
      timestamp,
      ...baseResponseProps
    } = response;

    // Create a root item that conforms to ArtifactSidebarItem type
    const rootItem: ArtifactSidebarItem = {
      ...baseResponseProps,
      // Required by Omit<LinksTree, 'children' | 'url'>
      lastUpdated: new Date(timestamp).toISOString(),
      lastVisited: new Date(timestamp).toISOString(),
      // Required by { id: string; url?: string } | { id?: string; url: string }
      url: rootUrl,
      // Additional properties
      name: extractNodeName(rootUrl, true),
      contentId,
      markdown: markdown?.content ?? undefined,
    };

    // Check if there's markdown content to add and it matches this node
    if (
      markdown &&
      markdown.contentId === contentId &&
      markdown.url === rootUrl
    ) {
      rootItem.markdown = markdown.content;
    }

    // Check if there's an existing item with the same URL or ID
    const existingIndex = updatedItems.findIndex(
      (item) =>
        (rootItem.url && item.url === rootItem.url) ||
        (rootItem.id && item.id === rootItem.id),
    );

    if (existingIndex !== -1) {
      // Replace the existing item
      updatedItems[existingIndex] = rootItem;
    } else {
      // Add the new item
      updatedItems.push(rootItem);
    }

    return updatedItems;
  }

  // Extract the tree data and count
  const { data: linksTree, count } = response.tree;

  // Function to recursively process nodes and add contentId
  const processNode = (
    node: LinksTree,
    parentPath: string[] = [],
  ): ArtifactSidebarItem => {
    // Determine if this is the root node by comparing URLs
    const isRoot = node.url === response.rootUrl;

    // For non-root nodes, only include properties from the node itself
    if (!isRoot) {
      const item: ArtifactSidebarItem = {
        // Only include properties from the node itself for non-root nodes
        name: node.name || extractNodeName(node.url, parentPath.length === 0),
        url: node.url,
        lastUpdated: node.lastUpdated,
        lastVisited: node.lastVisited,
        error: node.error,
        metadata: node.metadata,
        cleanedHtml: node.cleanedHtml,
        contentId, // Add contentId to every node
      };

      // Check if there's markdown content to add and it matches this node
      if (
        markdown &&
        markdown.contentId === contentId &&
        markdown.url === node.url
      ) {
        item.markdown = markdown.content;
      }

      // Process children recursively if they exist
      if (node.children && node.children.length > 0) {
        const newPath = [...parentPath, node.name || ''];
        item.children = node.children.map((child) =>
          processNode(child, newPath),
        );
      }

      return item;
    }

    // For the root node, include properties from both the response and the node
    const {
      tree: _tree, // omit tree
      status: _status, // omit status
      ancestors: _ancestors, // omit ancestors
      ...baseResponseProps
    } = response;

    const item: ArtifactSidebarItem = {
      ...baseResponseProps, // Include all response properties except those omitted above
      name: node.name || extractNodeName(node.url, parentPath.length === 0),
      url: node.url,
      lastUpdated: node.lastUpdated,
      lastVisited: node.lastVisited,
      error: node.error,
      metadata: node.metadata,
      cleanedHtml: node.cleanedHtml,
      contentId, // Add contentId to every node
    };

    // Check if there's markdown content to add and it matches this node
    if (
      markdown &&
      markdown.contentId === contentId &&
      markdown.url === node.url
    ) {
      item.markdown = markdown.content;
    }

    // Process children recursively if they exist
    if (node.children && node.children.length > 0) {
      const newPath = [...parentPath, node.name || ''];
      item.children = node.children.map((child) => processNode(child, newPath));
    }

    return item;
  };

  // Process the root node
  const rootItem = processNode(linksTree, []);

  // Add count to the root node if available
  if (typeof count === 'number') {
    rootItem.count = count;
  }

  // Check if there's an existing item with the same root URL or ID
  const existingIndex = updatedItems.findIndex(
    (item) =>
      (rootItem.url && item.url === rootItem.url) ||
      (rootItem.id && item.id === rootItem.id),
  );

  if (existingIndex !== -1) {
    // Replace the existing item
    updatedItems[existingIndex] = rootItem;
  } else {
    // Add the new item
    updatedItems.push(rootItem);
  }

  return updatedItems;
}
