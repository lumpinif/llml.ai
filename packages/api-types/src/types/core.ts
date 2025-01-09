/**
 * Core type definitions without runtime dependencies
 */
import type { ExtractedLinks } from '@/services/link/types';
import type { PageMetadata } from '@/services/metadata/types';
import type { CrawlMetrics } from '@/services/metrics/types';
import type {
  ContentFormat,
  ContentProcessingOptions,
  CrawlOptions,
} from '@/services/types';

/**
 * Represents the result of a single URL crawl.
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
 * Response from the crawl API endpoint
 *
 * @property jobId - Unique identifier for the crawl job
 * @property status - Status of the crawl job
 * @property message - Optional message related to the status
 * @property result - Crawl results based on status:
 *   - 'completed': Single result or array of results
 *   - 'failed', 'pending', 'queued': No result
 */
export type CrawlResponse =
  | {
      jobId: string;
      status: 'completed';
      message?: string;
      result: CrawlResult | CrawlResult[];
    }
  | {
      jobId: string;
      status: 'failed' | 'pending' | 'queued';
      message?: string;
      result?: never;
    };

export type { ContentFormat, ContentProcessingOptions, CrawlOptions };
