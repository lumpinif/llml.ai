import { z } from 'zod';
import { PuppeteerOptionsSchema } from './browser/types';
import { HTMLCleaningOptionsSchema } from './content/html-cleaning/types';
import { TurndownOptionsSchema } from './content/markdown-convertion/types';
import type { ExtractedLinks } from './link/types';
import { LinkExtractionOptionsSchema } from './link/types';
import type { PageMetadata } from './metadata/types';
import { MetadataOptionsSchema } from './metadata/types';
import type { CrawlMetrics } from './metrics/types';

/**
 * Represents the result of a single URL crawl
 *
 * @property url - URL crawled
 * @property status - HTTP status code of the page
 * @property browserSessionId - Unique ID of the Cloudflare's Browser Rendering service, which is created when you call puppeteer.launch(), used to crawl the page
 * @property completedTimestamp - Timestamp when the crawl was completed
 *
 * @property content - Content of the page in different formats
 * @property metadata - Extracted metadata of the page
 * @property links - Extracted links from the page
 * @property metrics - Metrics collected during crawling
 */
export interface CrawlResult {
  url: string;
  status: number | undefined;
  browserSessionId: string;
  completedTimestamp: string;

  // Content in different formats
  content?: {
    raw?: string;
    cleaned?: string;
    markdown?: string;
  };

  // Extracted data
  metadata?: PageMetadata;
  links?: ExtractedLinks;
  metrics?: CrawlMetrics;
}

// Zod schemas for validation
/**
 * Schema for content format types that can be extracted from a webpage
 */
export const ContentFormatSchema = z.enum(['raw', 'cleanedHTML', 'markdown']);

/**
 * Type of content that can be extracted from a webpage
 */
export type ContentFormat = z.infer<typeof ContentFormatSchema>;

/**
 * Schema for content processing options that control how webpage content is processed
 */
export const ContentProcessingOptionsSchema = z
  .object({
    format: z.array(ContentFormatSchema).optional().default(['markdown']),
    metadata: MetadataOptionsSchema.optional(),
    links: LinkExtractionOptionsSchema.optional(),
    includeTimings: z.boolean().optional(),
    includePageMetrics: z.boolean().optional(),
    includeHtmlCleaningMetrics: z.boolean().optional(),
    markdown: TurndownOptionsSchema.optional(),
    htmlCleaning: HTMLCleaningOptionsSchema.optional(),
  })
  .strict();

/**
 * Options for processing webpage content.
 *
 * @property format - Array of desired content formats to extract
 * - @defaults to ["markdown"]
 * @property metadata - Options for metadata extraction
 * @property links - Options for link extraction
 * @property includeTimings - Whether to include timing metrics (default: true)
 * @property includePageMetrics - Whether to include page performance metrics (default: false)
 * @property includeHtmlCleaningMetrics - Whether to include HTML cleaning metrics (default: false)
 * @property markdown - Options for markdown conversion
 * @property htmlCleaning - Options for HTML cleaning
 */
export type ContentProcessingOptions = Partial<
  z.input<typeof ContentProcessingOptionsSchema>
> & {
  format?: ContentFormat[];
  metadata?: z.infer<typeof MetadataOptionsSchema>;
  links?: z.infer<typeof LinkExtractionOptionsSchema>;
  markdown?: z.infer<typeof TurndownOptionsSchema>;
  htmlCleaning?: z.infer<typeof HTMLCleaningOptionsSchema>;
};

/**
 * Schema for main crawler configuration options used in runtime to validate Crawl Options
 *
 * @details
 * Used for Runtime validation (Zod schema with .strict() and detailed validation rules)
 */
export const CrawlOptionsSchema = z
  .object({
    puppeteerOptions: PuppeteerOptionsSchema.optional(),
    contentProcessingOptions: ContentProcessingOptionsSchema.optional(),
  })
  .strict();

/**
 * Main configuration options for the crawler used.
 *
 * @property puppeteerOptions - Browser behavior configuration
 * @property contentProcessingOptions - Content processing settings
 */
export type CrawlOptions = {
  puppeteerOptions?: z.infer<typeof PuppeteerOptionsSchema>;
  contentProcessingOptions?: ContentProcessingOptions;
};

// TODO: CHECK THE AUTH VALIDATION FOR THE PRIORITY
/**
 * Schema for the POST request body of a crawl request.
 *
 * @property url - URL to crawl
 * @property crawlOptions - Crawl options (optional)
 * @property priority - Priority of the crawl (default: "normal")
 * @property queue - Whether to queue the crawl (default: false), it can take either a boolean or a string "true"
 *
 */
export const CrawlRequestBodySchema = z
  .object({
    url: z.string(),
    crawlOptions: CrawlOptionsSchema.optional(),
    priority: z.enum(['high', 'normal', 'low']).optional().default('normal'),
    queue: z.preprocess((val) => {
      if (typeof val === 'string') {
        return val.toLowerCase() === 'true';
      }
      return val;
    }, z.boolean().optional().default(false)),
  })
  .strict();

export type CrawlRequestBody = z.infer<typeof CrawlRequestBodySchema>;
