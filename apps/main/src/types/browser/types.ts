import type { BrowsePostResponse } from '@/types/browse/types';
import type { MapPostResponse } from '@/types/map/types';
import type { PageMetadata } from '@/types/metadata-service/types';

export interface URLNode {
  url: string;
  fullUrl: string; // The complete URL including protocol, domain, path, etc.
  name: string; // Display name (last path segment or domain)
  type: 'file' | 'folder'; // Whether this is a leaf node or has children
  depth: number; // Depth in the URL tree (0 for domain, 1+ for paths)
  segment: string; // The path segment this node represents
  domain: string; // The domain this URL belongs to
  metadata?: PageMetadata; // Combined metadata from browse and map responses
  children: URLNode[]; // Child nodes
  browsePostResponse?: BrowsePostResponse; // Reference to browse response if available
  mapPostResponse?: MapPostResponse; // Reference to map response if available
  isExpanded?: boolean; // UI state for folder expansion
}

export interface URLTree {
  domains: Record<string, URLNode>; // Root nodes by domain
  allUrls: Record<string, URLNode>; // Flat map of all URLs for quick lookup
  lastUpdated: number; // Timestamp for cache invalidation
}
