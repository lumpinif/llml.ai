import type { BrowsePostResponse } from '@/types/browse/types';
import type { URLNode, URLTree } from '@/types/browser/types';
import type { MapPostResponse } from '@/types/map/types';
import type { PageMetadata } from '@/types/metadata-service/types';

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    // Remove www. prefix if present
    return urlObj.hostname.replace(/^www\./, '');
  } catch (error) {
    return url;
  }
}

/**
 * Extract path segments from URL
 */
export function extractPathSegments(url: string): string[] {
  try {
    const urlObj = new URL(url);
    return urlObj.pathname.split('/').filter(Boolean);
  } catch (error) {
    return [];
  }
}

/**
 * Extract display name from URL (last path segment or domain)
 */
export function extractDisplayName(url: string): string {
  try {
    const urlObj = new URL(url);
    const pathSegments = urlObj.pathname.split('/').filter(Boolean);

    if (pathSegments.length === 0) {
      return urlObj.hostname.replace(/^www\./, '');
    }

    const lastSegment = pathSegments[pathSegments.length - 1];
    return lastSegment || urlObj.hostname.replace(/^www\./, '');
  } catch (error) {
    return url;
  }
}

/**
 * Merge metadata from browse and map responses
 */
export function mergeMetadata(
  browseData?: BrowsePostResponse,
  mapData?: MapPostResponse,
): PageMetadata | undefined {
  if (!browseData && !mapData) {
    return undefined;
  }

  // Extract metadata from browse response
  const browseMetadata = browseData?.successful?.[0]?.data?.metadata;

  // Extract metadata from map response
  const mapMetadata =
    mapData?.status === 'success' ? mapData.data?.metadata : undefined;

  // Merge metadata with map taking precedence for conflicts
  return {
    ...browseMetadata,
    ...mapMetadata,
  };
}

/**
 * Create a URL node for the tree
 */
export function createURLNode(
  url: string,
  browseData?: BrowsePostResponse,
  mapData?: MapPostResponse,
  isFolder = false,
  depth = 0,
  segment = '',
  parentDomain = '',
): URLNode {
  const domain = extractDomain(url);
  const name = depth === 0 ? domain : segment || extractDisplayName(url);

  return {
    url,
    name,
    type: isFolder ? 'folder' : 'file',
    depth,
    segment,
    domain: parentDomain || domain,
    metadata: mergeMetadata(browseData, mapData),
    children: [],
    browsePostResponse: browseData,
    mapPostResponse: mapData,
    isExpanded: depth <= 0, // Auto-expand root level by default
  };
}

/**
 * Find or create path in the URL tree
 */
export function findOrCreatePath(
  tree: URLTree,
  url: string,
  mapResponses: Record<string, MapPostResponse>,
  browseData?: BrowsePostResponse,
  mapData?: MapPostResponse,
): URLNode {
  try {
    // If URL already exists in the tree, return it
    if (tree.allUrls[url]) {
      return tree.allUrls[url];
    }

    const urlObj = new URL(url);
    const domain = extractDomain(url);
    const pathSegments = extractPathSegments(url);

    // Create domain node if it doesn't exist
    if (!tree.domains[domain]) {
      // Check if this domain has any children in the map responses
      const hasMappedChildren = Object.values(mapResponses).some(
        (response) =>
          response.status === 'success' &&
          response.data?.url &&
          extractDomain(response.data.url) === domain &&
          ((response.data.internal && response.data.internal.length > 0) ||
            (response.data.children && response.data.children.length > 0)),
      );

      // Mark as folder if there are path segments or if we know it has children from map data
      const isDomainFolder = pathSegments.length > 0 || hasMappedChildren;

      const domainNode = createURLNode(
        `${urlObj.protocol}//${urlObj.host}`,
        undefined,
        undefined,
        isDomainFolder,
        0,
        '',
        domain,
      );

      tree.domains[domain] = domainNode;
      tree.allUrls[domainNode.url] = domainNode;
    }

    let currentNode = tree.domains[domain];
    let currentPath = `${urlObj.protocol}//${urlObj.host}`;

    // Create path nodes
    for (let i = 0; i < pathSegments.length; i++) {
      const segment = pathSegments[i];
      const isLastSegment = i === pathSegments.length - 1;
      const nextPath = `${currentPath}/${segment}`;

      // Look for existing child with this segment
      let childNode = currentNode.children.find(
        (child) => child.segment === segment,
      );

      if (!childNode) {
        // Create new node
        childNode = createURLNode(
          nextPath,
          isLastSegment ? browseData : undefined,
          isLastSegment ? mapData : undefined,
          !isLastSegment,
          i + 1,
          segment,
          domain,
        );

        currentNode.children.push(childNode);
        tree.allUrls[childNode.url] = childNode;
      } else if (isLastSegment) {
        // Update existing leaf node with new data
        if (childNode.browsePostResponse && browseData) {
          childNode.browsePostResponse = {
            ...childNode.browsePostResponse,
            ...browseData,
          };
        } else if (browseData) {
          childNode.browsePostResponse = browseData;
        }
        if (childNode.mapPostResponse && mapData) {
          childNode.mapPostResponse = {
            ...childNode.mapPostResponse,
            ...mapData,
          };
        } else if (mapData) {
          childNode.mapPostResponse = mapData;
        }
        childNode.metadata = mergeMetadata(
          childNode.browsePostResponse,
          childNode.mapPostResponse,
        );
      }

      currentNode = childNode;
      currentPath = nextPath;
    }

    // If URL has no path (just domain), update domain node
    if (pathSegments.length === 0) {
      if (currentNode.browsePostResponse && browseData) {
        currentNode.browsePostResponse = {
          ...currentNode.browsePostResponse,
          ...browseData,
        };
      } else if (browseData) {
        currentNode.browsePostResponse = browseData;
      }
      if (currentNode.mapPostResponse && mapData) {
        currentNode.mapPostResponse = {
          ...currentNode.mapPostResponse,
          ...mapData,
        };
      } else if (mapData) {
        currentNode.mapPostResponse = mapData;
      }
      currentNode.metadata = mergeMetadata(
        currentNode.browsePostResponse,
        currentNode.mapPostResponse,
      );
    }

    return currentNode;
  } catch (error) {
    // Handle invalid URLs by creating a simple node
    const fallbackNode = createURLNode(url, browseData, mapData);
    tree.allUrls[url] = fallbackNode;
    return fallbackNode;
  }
}

/**
 * Build URL tree from browse and map responses
 */
export function buildURLTree(
  browseResponses: Record<string, BrowsePostResponse>,
  mapResponses: Record<string, MapPostResponse>,
): URLTree {
  const tree: URLTree = {
    domains: {},
    allUrls: {},
    lastUpdated: Date.now(),
  };

  // Process browse responses first to establish base nodes
  for (const [url, response] of Object.entries(browseResponses)) {
    findOrCreatePath(tree, url, mapResponses, response, mapResponses[url]);
  }

  // Process map responses to add structure
  for (const [url, response] of Object.entries(mapResponses)) {
    // Add the main URL from the map response
    findOrCreatePath(tree, url, mapResponses, browseResponses[url], response);

    // Process internal links if available
    if (response.status === 'success' && response.data?.internal) {
      for (const internalUrl of response.data.internal) {
        findOrCreatePath(tree, internalUrl, mapResponses, undefined, undefined);
      }
    }

    // Process children if available
    if (response.status === 'success' && response.data?.children) {
      for (const child of response.data.children) {
        if (child.url) {
          // Add the child URL to the tree
          findOrCreatePath(tree, child.url, mapResponses, undefined, undefined);

          // Process internal links from children if available
          if (child.internal) {
            for (const nestedUrl of child.internal) {
              // Create path for each internal URL
              findOrCreatePath(
                tree,
                nestedUrl,
                mapResponses,
                undefined,
                undefined,
              );

              // Extract path segments to determine parent-child relationships
              const childUrlObj = new URL(child.url);
              const nestedUrlObj = new URL(nestedUrl);
              const childPath = childUrlObj.pathname;
              const nestedPath = nestedUrlObj.pathname;

              // If nested URL is a subpath of the child URL, ensure it's properly nested
              if (
                nestedPath.startsWith(childPath) &&
                nestedPath !== childPath
              ) {
                // Find the parent node for this nested URL
                const parentSegments = nestedPath.split('/').filter(Boolean);
                const parentPath = parentSegments.slice(0, -1).join('/');
                const parentUrl = `${nestedUrlObj.protocol}//${nestedUrlObj.host}/${parentPath}`;

                // Ensure parent path exists
                if (parentPath && parentPath !== childPath.replace(/^\//, '')) {
                  findOrCreatePath(
                    tree,
                    parentUrl,
                    mapResponses,
                    undefined,
                    undefined,
                  );
                }
              }
            }
          }
        }
      }
    }
  }

  // Process the tree to ensure proper folder structure
  processTreeStructure(tree);

  // Sort children alphabetically with folders first
  for (const node of Object.values(tree.allUrls)) {
    node.children = sortURLNodes(node.children);
  }

  return tree;
}

/**
 * Process the tree to ensure proper folder structure
 * This ensures that if we have URLs like /docs/api/context but no /docs/api node,
 * we create the intermediate folder nodes
 */
function processTreeStructure(tree: URLTree): void {
  // Get all URLs in the tree
  const urls = Object.keys(tree.allUrls);

  // Sort URLs by path length to process shorter paths first
  urls.sort((a, b) => a.length - b.length);

  for (const url of urls) {
    try {
      const urlObj = new URL(url);
      const pathSegments = urlObj.pathname.split('/').filter(Boolean);

      if (pathSegments.length <= 1) {
        continue; // Skip root and direct children of domains
      }

      // Check if all parent paths exist
      let currentPath = `${urlObj.protocol}//${urlObj.host}`;
      let parentNode = tree.allUrls[currentPath];

      for (let i = 0; i < pathSegments.length - 1; i++) {
        const segment = pathSegments[i];
        currentPath = `${currentPath}/${segment}`;

        // If this path doesn't exist, create it as a folder
        if (!tree.allUrls[currentPath]) {
          const newNode = findOrCreatePath(
            tree,
            currentPath,
            {},
            undefined,
            undefined,
          );
          newNode.type = 'folder';
        } else {
          // If the path exists, ensure it's marked as a folder
          const existingNode = tree.allUrls[currentPath];
          if (existingNode) {
            existingNode.type = 'folder';
          }
        }

        parentNode = tree.allUrls[currentPath];
      }
    } catch (error) {
      // Skip invalid URLs
      console.error(`Error processing URL structure for ${url}:`, error);
    }
  }

  // After creating all nodes, update types based on children
  for (const node of Object.values(tree.allUrls)) {
    // If a node has children, it should be a folder regardless of its initial type
    if (node.children.length > 0) {
      node.type = 'folder';
    }
  }
}

/**
 * Sort URL nodes (folders first, then alphabetically)
 */
export function sortURLNodes(nodes: URLNode[]): URLNode[] {
  return [...nodes].sort((a, b) => {
    // Folders first
    if (a.type === 'folder' && b.type === 'file') return -1;
    if (a.type === 'file' && b.type === 'folder') return 1;

    // Then alphabetically
    return a.name.localeCompare(b.name);
  });
}
