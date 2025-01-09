import { z } from 'zod';

/**
 * Schema for content format types
 */
export const ContentFormatSchema = z.enum(['raw', 'cleanedHTML', 'markdown']);

/**
 * Schema for content processing options
 */
export const ContentProcessingOptionsSchema = z
  .object({
    format: z.array(ContentFormatSchema).optional().default(['markdown']),
    metadata: z.record(z.unknown()).optional(),
    links: z.record(z.unknown()).optional(),
    includeTimings: z.boolean().optional(),
    includePageMetrics: z.boolean().optional(),
    includeHtmlCleaningMetrics: z.boolean().optional(),
    markdown: z.record(z.unknown()).optional(),
    htmlCleaning: z.record(z.unknown()).optional(),
  })
  .strict();

/**
 * Schema for crawler configuration options
 */
export const CrawlOptionsSchema = z
  .object({
    puppeteerOptions: z.record(z.unknown()).optional(),
    contentProcessingOptions: ContentProcessingOptionsSchema.optional(),
  })
  .strict();
