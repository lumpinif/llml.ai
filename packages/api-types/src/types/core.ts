/**
 * Core type definitions without runtime dependencies
 */
import type { ExtractedLinks } from '@/services/link/types';
import type { PageMetadata } from '@/services/metadata/types';
import type { CrawlMetrics } from '@/services/metrics/types';
export type {
  ContentFormat,
  ContentProcessingOptions,
  CrawlOptions,
  CrawlRequestBody,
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
 * Error issue structure from server
 */
export interface ErrorIssue {
  code: string;
  message: string;
  path?: (string | number)[];
  totalHits?: number;
  cause?: unknown;
}

/**
 * Error details structure
 */
export interface ErrorDetails {
  name: string;
  issues: ErrorIssue[];
}

//TODO: CONSIDER MAKING STATUS DEFINED IN ENUM
/**
 * Response of a crawl job.
 *
 * @property jobId - Unique identifier of the crawl job
 * @property status - Status of the crawl job
 * - "completed" - Crawl job finished successfully
 * - "failed" - Crawl job failed
 * - "pending" - Crawl job is waiting for a slot to be executed
 * - "queued" - Crawl job is queued and waiting for a slot to be executed
 * @property message - Optional message or error message
 * @property result - Array of CrawlResult objects containing the crawled data
 * @property error - Error details if the crawl job failed
 */
export interface CrawlResponse {
  jobId?: string;
  status?: 'completed' | 'failed' | 'pending' | 'queued';
  message?: string;
  result?: CrawlResult | CrawlResult[];
  error?: ErrorDetails;
}
