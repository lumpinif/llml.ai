import { generateUUID } from '@/lib/ai/id-generator';
import type { UIArtifact } from '@/types/artifact/type';
import { isFileUrl } from '@/utils/urls/url-utils';
import type {
  ExtractedLinks,
  LinksPostSuccessResponse,
  LinksTree as LinksTreeAPI,
  PageMetadata,
  SkippedLinks,
} from '@llml-browser/types';
import type { Json, LinksTreesDBInsert, User } from '@llml/supabase/types';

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
