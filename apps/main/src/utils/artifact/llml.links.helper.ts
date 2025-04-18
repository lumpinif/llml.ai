import { generateUUID } from '@/lib/ai/id-generator';
import type { UIArtifact } from '@/types/artifact/type';
import { isFileUrl, normalizeUrl } from '@/utils/urls/url-utils';
import type {
  ExtractedLinks,
  LinksPostSuccessResponse,
  LinksTree as LinksTreeAPI,
  PageMetadata,
  ReadSuccessResponse,
  ScrapedData,
  SkippedLinks,
  Tree,
} from '@llml-browser/types';
import type {
  Json,
  LinksTreesDB,
  LinksTreesDBInsert,
  User,
} from '@llml/supabase/types';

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
 * Extended LinksTreeAPI type that includes the view property
 * This provides better type safety when adding the view property to the tree
 */
interface LinksTreeWithView extends LinksTreeAPI {
  view: 'preview' | 'markdown' | 'metadata' | 'raw';
}

export function prepareLinksTreeForDB({
  tree,
  view = 'preview',
  user_id,
}: {
  tree: LinksPostSuccessResponse['tree'];
  view: UIArtifact['view'];
  user_id: User['id'];
}): LinksTreesDBInsert | undefined {
  if (!tree) return undefined;

  // Process tree recursively to add view property to each node
  function processNode(node: LinksTreeAPI): LinksTreesDBInsert {
    // Convert API types to Supabase Json types with proper typing
    const children: LinksTreeAPI[] | null = node.children || null;
    const extractedLinks: ExtractedLinks | null = node.extractedLinks || null;
    const skippedUrls: SkippedLinks | null = node.skippedUrls || null;
    const metadata: PageMetadata | null = node.metadata || null;

    // Only update the view property for children if they exist
    let childrenJson: Json = null;
    if (children && children.length > 0) {
      // Process all children recursively
      const processChildren = (nodes: LinksTreeAPI[]): LinksTreeWithView[] => {
        return nodes.map((child): LinksTreeWithView => {
          // Process this child's children recursively if they exist
          const childChildren = child.children
            ? processChildren(child.children)
            : undefined;

          // Return the child with view property and processed children
          return {
            ...child,
            view: isFileUrl(child.url) ? 'raw' : view,
            children: childChildren,
          };
        });
      };

      // Start the recursive processing
      const childrenWithView = processChildren(children);
      childrenJson = childrenWithView as unknown as Json;
    } else {
      childrenJson = children as unknown as Json;
    }

    const extractedLinksJson: Json = extractedLinks as unknown as Json;
    const skippedUrlsJson: Json = skippedUrls as unknown as Json;
    const metadataJson: Json = metadata as unknown as Json;

    // Create a new LinksTreeDB object with all properties from the node
    const processedNode: LinksTreesDBInsert = {
      // Required properties
      url: node.url,
      user_id,
      // Determine view based on URL type
      view: isFileUrl(node.url) ? 'raw' : view,
      // Optional properties with null fallbacks
      name: node.name ?? extractNodeName(node.url, true),
      lastUpdated: node.lastUpdated ?? new Date().toISOString(),
      lastVisited: node.lastVisited ?? null,
      rootUrl: node.rootUrl ?? null,
      executionTime: node.executionTime ?? null,
      totalUrls: node.totalUrls ?? null,
      error: node.error ?? undefined,
      metadata: metadataJson,
      extractedLinks: extractedLinksJson,
      skippedUrls: skippedUrlsJson,
      created_at: new Date().toISOString(),
      id: generateUUID(),
      // Use children with view property set
      children: childrenJson,
    };

    return processedNode;
  }

  return processNode(tree);
}

export function extractRootDomain(hostname: string): string {
  const hostnameParts = hostname.split('.');
  return hostnameParts.slice(-2).join('.');
}

export function getRootUrl(url: string): string {
  const urlObject = new URL(url);

  // By default, use the entire origin as root, if needed in future we can add subdomainAsRootUrl option to extractRootUrl from subdomains
  const rootDomain = urlObject.origin;

  return rootDomain;
}

export function createLinksTree({
  url,
  readResponse,
}: {
  url: string;
  readResponse?: ReadSuccessResponse;
}): LinksPostSuccessResponse['tree'] {
  // 1. Get root URL
  const rootUrl = getRootUrl(url);
  // 2. Get all ancestor URLs from root to full url
  const urlObj = new URL(url);
  const pathSegments = urlObj.pathname.split('/').filter(Boolean);
  const internalLinks: string[] = [];
  for (let i = 0; i <= pathSegments.length; i++) {
    const subPath = pathSegments.slice(0, i).join('/');
    const fullUrl =
      subPath.length > 0 ? `${urlObj.origin}/${subPath}` : urlObj.origin;
    internalLinks.push(fullUrl);
  }

  // 3. Build the tree
  const tree = buildLinksTree({
    internalLinks,
    rootUrl,
    metadata: readResponse?.metadata,
  });

  // 4. Add executionTime if present
  if (tree && readResponse?.metrics?.readableDuration) {
    tree.executionTime = readResponse.metrics.readableDuration;
  }

  return tree;
}

export function findUrlInLinksTrees(
  trees: Array<LinksTreesDB>,
  targetUrl: string,
): boolean {
  for (const tree of trees) {
    if (tree.url === targetUrl) return true;
    if (
      tree.children &&
      Array.isArray(tree.children) &&
      tree.children.length > 0
    ) {
      if (findUrlInLinksTrees(tree.children as LinksTreesDB[], targetUrl))
        return true;
    }
  }
  return false;
}

interface BuildLinksTreeOptions {
  internalLinks: string[] | undefined;
  rootUrl: string;
  metadata?: ScrapedData['metadata'];
  folderFirst?: boolean;
  linksOrder?: 'page' | 'alphabetical';
}

export function buildLinksTree({
  internalLinks,
  rootUrl,
  metadata,
  folderFirst = true,
  linksOrder = 'page',
}: BuildLinksTreeOptions): Tree | undefined {
  // Normalize the root URL for consistent comparison
  const normalizedRootUrl = normalizeUrl({
    url: rootUrl,
    baseUrl: rootUrl,
    removeQueryParams: true,
  });

  // Current timestamp for lastUpdated
  const now = new Date().toISOString();

  const rootNode: Tree = {
    totalUrls: 1, // Start with 1 to count the root node itself
    executionTime: undefined,
    name: new URL(normalizedRootUrl).hostname,
    url: normalizedRootUrl,
    rootUrl: normalizedRootUrl,
    lastUpdated: now, // Set timestamp for root node creation
    metadata: metadata ? metadata : undefined,
    children: [],
  };

  // If no internal links, return just the root node
  if (!internalLinks || internalLinks.length === 0) {
    return rootNode;
  }

  // urlMap stores nodes already created, keyed by their FULL normalized URL
  const urlMap: Map<string, Tree> = new Map();
  urlMap.set(rootNode.url, rootNode);

  // --- 2. Sort Links for Efficient Processing (Optional but helpful) ---
  // Sorting by length/depth helps ensure parent paths are likely processed before children
  const sortedLinks = [...internalLinks].sort((a, b) => a.length - b.length);

  // --- 3. Process Each Link and Place in Tree ---
  for (const linkUrl of sortedLinks) {
    try {
      // Skip if already processed (shouldn't happen often with sorting, but good safeguard)
      if (urlMap.has(linkUrl)) {
        continue;
      }

      // --- a. Basic Validation and Normalization ---
      // Use the same normalization as used during extraction
      const normalizedLinkUrl = normalizeUrl({
        url: linkUrl,
        baseUrl: rootUrl,
        removeQueryParams: true,
      });

      // Skip if already processed (shouldn't happen often with sorting, but good safeguard)
      if (urlMap.has(normalizedLinkUrl)) {
        continue;
      }

      // --- b. Determine Path Segments Relative to Root ---
      const linkUrlObj = new URL(normalizedLinkUrl);
      const rootUrlObj = new URL(normalizedRootUrl);
      const segments: string[] = [];

      // Handle Subdomain differences e.g., https://sub.example.com -> https://example.com
      if (linkUrlObj.hostname !== rootUrlObj.hostname) {
        if (
          linkUrlObj.hostname.endsWith(
            `.${extractRootDomain(rootUrlObj.hostname)}`,
          )
        ) {
          const subParts = linkUrlObj.hostname.split('.');
          const rootParts = rootUrlObj.hostname.split('.');
          // Prepend the differing subdomain parts
          segments.push(
            ...subParts.slice(0, subParts.length - rootParts.length),
          );
        } else {
          // Different root domain entirely - should technically not be in internalLinks, but skip if it is
          console.warn(`Skipping link with different root domain: ${linkUrl}`);
          continue;
        }
      }

      // Add pathname segments
      segments.push(...linkUrlObj.pathname.split('/').filter(Boolean)); // filter(Boolean) removes empty strings

      // --- c. Traverse/Create Nodes ---
      let currentNode = rootNode;
      let currentPathUrl = normalizedRootUrl; // Start building path from root

      for (let i = 0; i < segments.length; i++) {
        const segment = segments[i];
        let nextNodeUrl: string;

        // Construct the URL for the *next* node level
        try {
          // Is this the first segment AND does it represent the subdomain part?
          if (
            i === 0 &&
            linkUrlObj.hostname !== rootUrlObj.hostname &&
            segment === linkUrlObj.hostname.split('.')[0]
          ) {
            // Construct subdomain URL
            nextNodeUrl = `${linkUrlObj.protocol}//${segment}.${extractRootDomain(rootUrlObj.hostname)}`;
          } else {
            // Append path segment, avoiding double slashes
            const separator = currentPathUrl.endsWith('/') ? '' : '/';
            nextNodeUrl = `${currentPathUrl}${separator}${segment}`;
            // Re-normalize intermediate paths to handle potential trailing slashes etc.
            nextNodeUrl = normalizeUrl({
              url: nextNodeUrl,
              baseUrl: rootUrl,
              removeQueryParams: true,
            });
          }
        } catch (e) {
          console.error(
            `Error building intermediate URL for segment '${segment}' from ${currentPathUrl}:`,
            e,
          );
          break; // Stop processing this link if URL construction fails
        }

        let nextNode = urlMap.get(nextNodeUrl);

        if (!nextNode) {
          // Node doesn't exist, create it
          nextNode = {
            name: segment,
            url: nextNodeUrl,
            lastUpdated: now, // Set timestamp for new node creation
            metadata: metadata ? metadata : undefined,

            children: [],
          };
          urlMap.set(nextNodeUrl, nextNode); // Add to map

          // Ensure the parent's children array exists
          if (!currentNode?.children) {
            currentNode.children = [];
          }
          currentNode?.children.push(nextNode);

          // Sort children per folderFirst/linksOrder
          if (currentNode?.children && currentNode.children.length > 1) {
            currentNode.children = sortNodeChildren(
              currentNode.children,
              folderFirst,
              linksOrder,
            );
          }
        }

        // Move to the next node for the next segment
        currentNode = nextNode;
        currentPathUrl = nextNode.url; // Update currentPathUrl for the next segment's base
      }
      // After loop, currentNode is the node for the original linkUrl
    } catch (error) {
      console.error(`Failed to process link: ${linkUrl}`, error);
      // Optionally add to a list of failed links
    }
  }

  // --- 4. Optional: Prune empty children arrays from leaf nodes ---
  pruneEmptyChildren(rootNode);

  // Final sort of all levels to ensure consistent folder-first display
  const sortQueue: Tree[] = [rootNode];
  while (sortQueue.length > 0) {
    const node = sortQueue.shift();
    if (node?.children && node.children.length > 1) {
      node.children = sortNodeChildren(node.children, folderFirst, linksOrder);
      sortQueue.push(...node.children);
    }
  }

  // Sort children at each level for consistent display
  if (rootNode.children && rootNode.children.length > 0) {
    rootNode.children = sortNodeChildren(
      rootNode.children,
      folderFirst,
      linksOrder,
    );
  }

  // Add the total count of URLs in the tree
  rootNode.totalUrls = countTreeLinks(rootNode);

  return rootNode;
}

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

function pruneEmptyChildren(node: Tree) {
  if (node.children) {
    if (node.children.length === 0) {
      node.children = undefined; // Remove empty array for leaf nodes
    } else {
      node.children.forEach(pruneEmptyChildren); // Recurse
    }
  }
}

/**
 * Recursively counts the total number of nodes in a tree
 * @param node The tree node to count
 * @returns The total number of nodes in the tree (including the root)
 */
export function countTreeLinks(node: Tree | undefined): number {
  if (!node) {
    return 0;
  }

  // Count the current node
  let count = 1;

  // Recursively count all children
  if (node.children && node.children.length > 0) {
    for (const child of node.children) {
      count += countTreeLinks(child);
    }
  }

  return count;
}
