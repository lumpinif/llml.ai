import { z } from 'zod';

/** Schema for configuring link extraction behavior */
export const LinkExtractionOptionsSchema = z
  .object({
    includeInternal: z.boolean().optional().default(true), // Include links from same domain
    includeExternal: z.boolean().optional().default(false), // Include links from other domains
    includeMedia: z.boolean().optional().default(false), // Include media files (images, videos, docs)
    excludePatterns: z.array(z.string()).optional(), // Regex patterns to exclude URLs
    removeQueryParams: z.boolean().optional(), // Remove query parameters from URLs
  })
  .strict();

/** Schema for storing extracted links by category */
export const ExtractedLinksSchema = z.object({
  internal: z.array(z.string()).optional(),
  external: z.array(z.string()).optional(),
  media: z
    .object({
      images: z.array(z.string()).optional(),
      videos: z.array(z.string()).optional(),
      documents: z.array(z.string()).optional(),
    })
    .optional(),
});

/**
 * Configuration options for link extraction behavior.
 *
 * @property includeInternal - Whether to include links from the same domain
 * @property includeExternal - Whether to include links from other domains
 * @property includeMedia - Whether to include media files (images, videos, docs)
 * @property excludePatterns - List of regex patterns to exclude URLs
 * @property removeQueryParams - Whether to remove query parameters from URLs
 */
export type LinkExtractionOptions = z.infer<typeof LinkExtractionOptionsSchema>;

/**
 * Structure containing extracted links categorized by type.
 *
 * @property internal - Array of links from the same domain
 * @property external - Array of links from other domains
 * @property media - Object containing arrays of media links categorized by type
 * @property media.images - Array of image file URLs
 * @property media.videos - Array of video file URLs
 * @property media.documents - Array of document file URLs
 */
export type ExtractedLinks = z.infer<typeof ExtractedLinksSchema>;
