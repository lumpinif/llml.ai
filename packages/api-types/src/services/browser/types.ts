import { z } from 'zod';

/**
 * Response from the `getLimits` method of `Browser`.
 * @public
 * @property activeSessions - List of currently active session IDs.
 * @property maxConcurrentSessions - Maximum number of concurrent browser sessions allowed.
 * @property allowedBrowserAcquisitions - Whether new browser sessions can be opened.
 * @property timeUntilNextAllowedBrowserAcquisition - Wait time before next browser launch.
 */
export interface LimitsResponse {
  activeSessions: Array<{
    id: string;
  }>;
  maxConcurrentSessions: number;
  allowedBrowserAcquisitions: number;
  timeUntilNextAllowedBrowserAcquisition: number;
}

/**
 * Represents the status of a browser managed by the `BrowserDOManager`.
 *
 * @property doId - The ID of the Durable Object managing this browser.
 * @property browserInfo - Information about the browser. Contains:
 *   - isProcessing - Whether the browser is currently processing a request.
 *   - browserSessionId: The ID of the browser session.
 *   - status: The status of the browser (connected/free/not_initialized).
 *   - browserCloseInSecondsBy: The number of seconds the browser will close if there is no activity.
 * @property sessionInfo - Information about the session if the browser is `connected`. Contains:
 *   - idleTimeInSeconds: Time since last activity.
 *   - isConnected: Whether the browser is connected to a page.
 *   - startTime: The timestamp when the browser was created.
 *   - startTimeReadable: Human readable time when the browser was created.
 *   - connectionId: The ID of the connection to the browser.
 *   - connectionStartTime: The timestamp when the connection to the browser was established.
 *   - connectionStartTimeReadable: Human readable time when the connection to the browser was established.
 * @property activeLimits - Information about browser active limits from puppeteer. Contains:
 *   - activeSessions: List of currently active session IDs.
 *   - maxConcurrentSessions: Maximum number of concurrent browser sessions allowed.
 *   - allowedBrowserAcquisitions: Whether new browser sessions can be opened.
 *   - timeUntilNextAllowedBrowserAcquisition: Wait time before next browser launch.
 */
export interface BrowserStatus {
  doId: string; // Durable Object ID managing this browser
  browserInfo: {
    isProcessing: boolean;
    browserSessionId?: string;
    status: 'connected' | 'free' | 'not_initialized';
    browserCloseInSecondsBy?: number;
  };
  sessionInfo?: {
    idleTimeInSeconds?: number; // Time since last activity
    isConnected: boolean;
    startTime: number;
    startTimeReadable: string; // Human readable time
    connectionId: string | undefined;
    connectionStartTime?: number;
    connectionStartTimeReadable?: string; // Human readable time
  };
  activeLimits?: LimitsResponse;
}

/**
 * Schema for Puppeteer browser configuration options
 */
export const PuppeteerOptionsSchema = z
  .object({
    waitUntil: z
      .enum(['networkidle0', 'networkidle2', 'domcontentloaded', 'load'])
      .optional(),
    timeout: z.number().optional(),
    userAgent: z.string().optional(),
    headers: z.record(z.string()).optional(),
    cookies: z
      .array(
        z
          .object({
            name: z.string(),
            value: z.string(),
            domain: z.string(),
          })
          .strict(),
      )
      .optional(),
    blockImages: z.boolean().optional(),
    blockStyles: z.boolean().optional(),
    blockFonts: z.boolean().optional(),
    bypassCSP: z.boolean().optional(),
    incognito: z.boolean().optional(),
    mobile: z.boolean().optional(),
    viewport: z
      .object({
        width: z.number(),
        height: z.number(),
        deviceScaleFactor: z.number().optional(),
        isMobile: z.boolean().optional(),
        hasTouch: z.boolean().optional(),
        isLandscape: z.boolean().optional(),
      })
      .strict()
      .optional(),
    ignoreHTTPSErrors: z.boolean().optional(),
  })
  .strict();

/**
 * Configuration options for Puppeteer browser behavior.
 *
 * @property waitUntil - When to consider navigation finished
 * @property timeout - Maximum navigation time in milliseconds
 * @property userAgent - Specific user agent to use
 * @property headers - Additional HTTP headers for requests
 * @property cookies - Cookies to set for the page
 * @property blockImages - Whether to block image loading
 * @property blockStyles - Whether to block CSS loading
 * @property blockFonts - Whether to block font loading
 * @property bypassCSP - Whether to bypass Content Security Policy
 * @property incognito - Whether to use incognito context
 * @property mobile - Whether to emulate mobile device
 * @property viewport - Screen resolution and device settings
 * @property ignoreHTTPSErrors - Whether to ignore HTTPS errors
 */
export type PuppeteerOptions = z.infer<typeof PuppeteerOptionsSchema>;
