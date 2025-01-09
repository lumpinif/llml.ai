/**
 * Core type definitions without runtime dependencies
 */

import type { ExtractedLinks } from '@/services/link/types';
import type { PageMetadata } from '@/services/metadata/types';
import type { CrawlMetrics } from '@/services/metrics/types';

/**
 * Represents the result of a single URL crawl
 */
export interface CrawlResult {
  url: string;
  status: number | undefined;
  browserSessionId: string;
  completedTimestamp: string;
  content?: {
    raw?: string;
    cleaned?: string;
    markdown?: string;
  };
  metadata?: PageMetadata;
  links?: ExtractedLinks;
  metrics?: CrawlMetrics;
}

/**
 * Content format types that can be extracted from a webpage
 */
export type ContentFormat = 'raw' | 'cleanedHTML' | 'markdown';

/**
 * Options for processing webpage content
 */
export interface ContentProcessingOptions {
  format?: ContentFormat[];
  metadata?: Record<string, unknown>;
  links?: Record<string, unknown>;
  includeTimings?: boolean;
  includePageMetrics?: boolean;
  includeHtmlCleaningMetrics?: boolean;
  markdown?: Record<string, unknown>;
  htmlCleaning?: Record<string, unknown>;
}

/**
 * Main configuration options for the crawler
 */
export interface CrawlOptions {
  puppeteerOptions?: Record<string, unknown>;
  contentProcessingOptions?: ContentProcessingOptions;
}
