import type { HTMLCleaningMetrics } from '../content/html-cleaning/types';

/**
 * @public
 * Performance metrics for page load and execution
 */
export interface Metrics {
  Timestamp?: number;
  Documents?: number;
  Frames?: number;
  JSEventListeners?: number;
  Nodes?: number;
  LayoutCount?: number;
  RecalcStyleCount?: number;
  LayoutDuration?: number;
  RecalcStyleDuration?: number;
  ScriptDuration?: number;
  TaskDuration?: number;
  JSHeapUsedSize?: number;
  JSHeapTotalSize?: number;
}

/**
 * Page load timings collected during crawl.
 *
 * @property totalDuration - Total time to load the page (in milliseconds)
 * @property domContentDuration - Time to load content (DOM ready) (in milliseconds)
 * @property loadDuration - Time to load all resources (load event) (in milliseconds)
 * @property startTime - Timestamp of the start of the page load (in milliseconds)
 * @property domContentLoaded - Timestamp of the DOMContentLoaded event (in milliseconds)
 * @property loadComplete - Timestamp of the load event (in milliseconds)
 */
export interface PageLoadTimings {
  totalDuration: number;
  domContentDuration: number;
  loadDuration: number;
  startTime: number;
  domContentLoaded: number;
  loadComplete: number;
}

/**
 * Metrics and timings collected for a webpage.
 *
 * @property pageMetrics - Performance metrics for page load and execution
 * @property pageLoadTimings - Timing details of various page load events
 */
export interface PageMetrics {
  pageMetrics?: Metrics;
  pageLoadTimings?: PageLoadTimings;
}

/**
 * Metrics collected during a webpage crawl.
 *
 * @extends PageMetrics
 * @property htmlCleaning - Metrics related to HTML cleaning and sanitization
 * @property crawlTimings - Timings related to the crawl process
 * @property crawlTimings.startTime - Timestamp when the crawl started (in milliseconds)
 * @property crawlTimings.endTime - Timestamp when the crawl ended (in milliseconds)
 * @property crawlTimings.totalDuration - Total duration of the crawl (in milliseconds)
 * @property crawlTimings.contentProcessingDuration - Duration of content processing during the crawl (in milliseconds)
 */
export interface CrawlMetrics extends PageMetrics {
  htmlCleaning?: HTMLCleaningMetrics;
  crawlTimings?: {
    startTime: number;
    endTime: number;
    totalDuration: number;
    contentProcessingDuration: number;
  };
}
