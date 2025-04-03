import { z } from 'zod';

export const MetadataOptionsSchema = z.object({
  title: z.boolean().optional().default(true),
  description: z.boolean().optional().default(true),
  language: z.boolean().optional().default(true),
  canonical: z.boolean().optional().default(true),
  robots: z.boolean().optional().default(true),
  author: z.boolean().optional().default(true),
  keywords: z.boolean().optional().default(true),
  favicon: z.boolean().optional().default(true),
  openGraph: z.boolean().optional().default(true),
  twitter: z.boolean().optional().default(true),
});

// Flat metadata schema that combines all metadata fields
export const PageMetadataSchema = z.object({
  // Basic metadata
  title: z.string().optional(),
  description: z.string().optional(),
  language: z.string().optional(),
  canonical: z.string().url().optional(),
  robots: z.string().optional(),
  author: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  lastModified: z.string().optional().nullable(),
  favicon: z.string().url().optional(),

  // OpenGraph metadata (flattened)
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().url().optional(),
  ogUrl: z.string().url().optional(),
  ogType: z.string().optional(),
  ogSiteName: z.string().optional(),

  // Twitter Card metadata (flattened)
  twitterCard: z.string().optional(),
  twitterSite: z.string().optional(),
  twitterCreator: z.string().optional(),
  twitterTitle: z.string().optional(),
  twitterDescription: z.string().optional(),
  twitterImage: z.string().url().optional(),
});

/**
 * Options for controlling which metadata fields should be extracted.
 * All fields are optional and default to false if not specified.

 * Controls which metadata fields should be extracted from the webpage.
 *
 * @property title - Extract page title
 * @property description - Extract meta description
 * @property language - Extract page language
 * @property canonical - Extract canonical URL
 * @property robots - Extract robots directives
 * @property author - Extract author information
 * @property keywords - Extract meta keywords
 * @property openGraph - Extract Open Graph metadata
 * @property twitter - Extract Twitter Card metadata
 * @property favicon - Extract favicon URL
 */
export type MetadataOptions = z.infer<typeof MetadataOptionsSchema>;

/**
 * Represents all metadata that can be extracted from a webpage.
 * All fields are optional as they may not be present in every webpage.
 *
 * @property title - Page title from title tag or meta title
 * @property description - Page description from meta description
 * @property language - Page language from html lang attribute
 * @property canonical - Canonical URL from link rel="canonical"
 * @property robots - Robots directives from meta robots
 * @property author - Author information from meta author
 * @property keywords - Keywords array from meta keywords
 * @property lastModified - Last modified date from HTTP headers
 * @property ogTitle - OpenGraph title
 * @property ogDescription - OpenGraph description
 * @property ogImage - OpenGraph image URL
 * @property ogUrl - OpenGraph URL
 * @property ogType - OpenGraph type
 * @property ogSiteName - OpenGraph site name
 * @property twitterCard - Twitter card type
 * @property twitterSite - Twitter site username
 * @property twitterCreator - Twitter creator username
 * @property twitterTitle - Twitter title
 * @property twitterDescription - Twitter description
 * @property twitterImage - Twitter image URL
 * @property favicon - Favicon URL
 */
export type PageMetadata = z.infer<typeof PageMetadataSchema>;
