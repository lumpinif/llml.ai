import { z } from 'zod';
import { HTMLCleaningOptionsSchema } from '../html-cleaning/types';
import {
  type ExtractedLinks,
  LinkExtractionOptionsSchema,
} from '../link-service/types';
import {
  MetadataOptionsSchema,
  type PageMetadata,
} from '../metadata-service/types';

export const scrapeDataOptionsSchema = z.object({
  metadataOptions: MetadataOptionsSchema.optional(),
  linksOptions: LinkExtractionOptionsSchema.optional(),
  cleanedHtmlOptions: HTMLCleaningOptionsSchema.optional(),
});

export const mapOptionsSchema = z.object({
  url: z.string().url(),
  metadata: z.preprocess(
    (val) => val === 'true' || val === true,
    z.boolean().optional(),
  ),
  cleanedHtml: z.preprocess(
    (val) => val === 'true' || val === true,
    z.boolean().optional(),
  ),
  maxSteps: z
    .preprocess(
      (val) => (typeof val === 'string' ? Number.parseInt(val, 10) : val),
      z.number().int().min(1).max(3).default(1),
    )
    .optional(),
  robots: z.preprocess(
    (val) => val === 'true' || val === true,
    z.boolean().optional(),
  ),
  sitemapXML: z.preprocess(
    (val) => val === 'true' || val === true,
    z.boolean().optional(),
  ),
  ...scrapeDataOptionsSchema.shape,
});

export type MapOptions = z.infer<typeof mapOptionsSchema>;

/**
 * Meta Files Interface - contains robots.txt and sitemap.xml content
 */
export interface MetaFiles {
  robots?: string;
  sitemapXML?: string;
}

/**
 * Link Node Interface - represents a node in the site map tree
 */
export interface LinkNode extends ExtractedLinks {
  url: string;
  children?: LinkNode[];
  error?: string;
  metadata?: PageMetadata;
  cleanedHtml?: string;
  skippedUrls?: Array<{ url: string; reason: string }>;
}

/**
 * Site Map Interface - represents the complete site map for a URL
 */
export interface SiteMap {
  url?: string;
  title?: string;
  description?: string;
  metadata?: PageMetadata;
  cleanedHtml?: string;
  map?: Omit<LinkNode, 'url'>;
  metaFiles?: MetaFiles;
  skippedUrls?: Array<{ url: string; reason: string }>;
}

/**
 * Context for building the site map
 */
export interface SiteMapContext {
  visitedUrls: Set<string>;
  urlToNode: Map<string, LinkNode>;
  skippedUrls?: Map<string, string>;
}

/**
 * Represents a skipped URL with the reason it was skipped
 */
export interface SkippedUrl {
  url: string;
  reason: string;
}

/**
 * Map Success Response Interface - returned when the scraping is successful
 */
export interface MapSuccessResponse {
  requestDuration: string;
  status: 'success';
  data: SiteMap;
}

/**
 * Map Error Response Interface - returned when the scraping fails
 */
export interface MapErrorResponse {
  status: 'failed';
  error: string;
  requestDuration: string;
}

/**
 * Map Response Type - union of success and error responses
 */
export type MapResponse = MapSuccessResponse | MapErrorResponse;
