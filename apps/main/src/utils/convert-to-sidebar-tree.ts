import type { ArtifactSidebarItem } from '@/types/artifact/type';
import type { LinkNode } from '@/types/map/types';

/**
 * Extracts the path name from a URL to use as a display name
 */
function extractNameFromUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    // If it's just the domain with no path, return the hostname
    if (urlObj.pathname === '/') {
      return urlObj.hostname;
    }
    // Otherwise return the pathname without leading slash
    const pathname = urlObj.pathname.startsWith('/')
      ? urlObj.pathname.substring(1)
      : urlObj.pathname;
    return `${urlObj.hostname}${pathname ? `/${pathname}` : ''}`;
  } catch (error) {
    // If URL parsing fails, return the original URL
    return url;
  }
}

/**
 * Converts a LinkNode to an ArtifactSidebarItem
 */
export function convertLinkNodeToSidebarItem({
  node,
  contentId,
  rootUrl,
}: {
  node: LinkNode;
  contentId?: string;
  rootUrl?: string;
}): ArtifactSidebarItem {
  const url = node.url || '';
  const name = extractNameFromUrl(url);
  const favicon = node.metadata?.favicon;

  const sidebarItem: ArtifactSidebarItem = {
    name,
    url,
    icon: rootUrl === url ? favicon : undefined,
  };

  if (contentId) {
    sidebarItem.contentId = contentId;
  }

  // Initialize children array if needed
  let children: ArtifactSidebarItem[] = [];

  // Process children if they exist
  if (node.children && node.children.length > 0) {
    children = node.children.map((child) =>
      // Pass the contentId to child nodes as well
      convertLinkNodeToSidebarItem({ node: child, rootUrl }),
    );
  }

  // Process internal links if they exist
  // This handles the case where internal links are listed but not yet expanded
  if (node.internal && node.internal.length > 0) {
    // Create a set of existing URLs to avoid duplicates
    const existingUrls = new Set(children.map((child) => child.url));

    // Only add internal links that don't already exist in children
    const internalItems = node.internal
      .filter((internalUrl) => !existingUrls.has(internalUrl))
      .map((internalUrl) => ({
        name: extractNameFromUrl(internalUrl),
        url: internalUrl,
        // Add contentId to internal links as well
        ...(contentId ? { contentId } : {}),
      }));

    // Combine children from both sources
    children = [...children, ...internalItems];
  }

  // Only add children property if there are children
  if (children.length > 0) {
    sidebarItem.children = children;
  }

  return sidebarItem;
}

/**
 * Type guard for LinkNode
 */
export function isLinkNode(node: unknown): node is LinkNode {
  return (
    node !== null &&
    typeof node === 'object' &&
    ('url' in (node as Record<string, unknown>) ||
      'children' in (node as Record<string, unknown>) ||
      'internal' in (node as Record<string, unknown>))
  );
}
