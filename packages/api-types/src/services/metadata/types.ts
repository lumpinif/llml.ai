import { z } from 'zod';

export const MetadataOptionsSchema = z
  .object({
    title: z.boolean().optional(),
    description: z.boolean().optional(),
    language: z.boolean().optional(),
    canonical: z.boolean().optional(),
    robots: z.boolean().optional(),
    author: z.boolean().optional(),
    keywords: z.boolean().optional(),
    openGraph: z.boolean().optional(),
    twitter: z.boolean().optional(),
  })
  .strict();

export const OpenGraphSchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    image: z.string().url().optional(),
    url: z.string().url().optional(),
    type: z.string().optional(),
    siteName: z.string().optional(),
  })
  .strict();

export const TwitterCardSchema = z
  .object({
    card: z.string().optional(),
    site: z.string().optional(),
    creator: z.string().optional(),
    title: z.string().optional(),
    description: z.string().optional(),
    image: z.string().url().optional(),
  })
  .strict();

export const PageMetadataSchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    language: z.string().optional(),
    canonical: z.string().url().optional(),
    robots: z.string().optional(),
    author: z.string().optional(),
    keywords: z.array(z.string()).optional(),
    openGraph: OpenGraphSchema.optional(),
    twitter: TwitterCardSchema.optional(),
  })
  .strict();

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
 * 
 * - Represents the Open Graph protocol metadata used for rich object previews.
 *
 * @property title - og:title - The title of the object
 * @property description - og:description - A description of the object
 * @property image - og:image - An image URL representing the object
 * @property url - og:url - The canonical URL of the object
 * @property type - og:type - The type of the object (e.g., website, article)
 * @property siteName - og:site_name - The name of the overall website
 * 
 *
 * @property twitter - Extract Twitter Card metadata
 * 
 * - Twitter's card metadata used for rich Twitter previews.
 *
 * @property card - twitter:card - The type of Twitter Card
 * @property site - twitter:site - @username of website
 * @property creator - twitter:creator - @username of content creator
 * @property title - twitter:title - Title of content
 * @property description - twitter:description - Description of content
 * @property image - twitter:image - Image URL for the card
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
 * @property openGraph - Open Graph protocol metadata
 * @property twitter - Twitter Card metadata
 */
export type PageMetadata = z.infer<typeof PageMetadataSchema>;
