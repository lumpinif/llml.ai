import { z } from 'zod';

/** Schema for HTML cleaning configuration options */
export const HTMLCleaningOptionsSchema = z
  .object({
    allowedHTMLTags: z.array(z.string()).optional(),
    disallowedHTMLTags: z.array(z.string()).optional(),
    extractMainContent: z.boolean().optional(),
    documentBaseUrl: z.string().optional(),
    removeBase64Images: z.boolean().optional(),
  })
  .strict();

/**
 * Configuration options for HTML content cleaning and sanitization.
 * Controls which elements are preserved or removed during processing.
 *
 * @property allowedHTMLTags - HTML tags to preserve in the output
 * @property disallowedHTMLTags - HTML tags to remove from the output
 * @property extractMainContent - Whether to extract only the main content area
 * @property documentBaseUrl - Base URL for resolving relative URLs
 * @property removeBase64Images - Whether to remove base64 encoded images (default: true)
 *
 * @example
 * {
 *   allowedHTMLTags: ['p', 'h1', 'h2'],
 *   disallowedHTMLTags: ['script', 'style'],
 *   extractMainContent: true,
 *   documentBaseUrl: 'https://example.com',
 *   removeBase64Images: true
 * }
 */

export type HTMLCleaningOptions = z.infer<typeof HTMLCleaningOptionsSchema>;

/** Schema for defining patterns to match DOM elements */
export const ElementPatternSchema = z
  .object({
    tag: z.union([z.string(), z.instanceof(RegExp)]).optional(),
    attributes: z
      .array(
        z
          .object({
            name: z.union([z.string(), z.instanceof(RegExp)]),
            value: z.union([z.string(), z.instanceof(RegExp)]).optional(),
          })
          .strict(),
      )
      .optional(),
    classNames: z.array(z.union([z.string(), z.instanceof(RegExp)])).optional(),
    ids: z.array(z.union([z.string(), z.instanceof(RegExp)])).optional(),
  })
  .strict();

/**
 * Defines a pattern for matching DOM elements based on their properties.
 * Used for targeted element selection during HTML sanitization.
 *
 * @property tag - Element tag name or regex pattern (e.g., 'div', /^h[1-6]$/)
 * @property attributes - List of attribute patterns to match (name and optional value)
 * @property classNames - List of class names or regex patterns to match
 * @property ids - List of ID patterns to match
 *
 * @example
 * {
 *   tag: 'div',
 *   attributes: [{ name: 'data-.*', value: 'test.*' }],
 *   classNames: ['content', 'sidebar.*'],
 *   ids: ['main']
 * }
 */

export type ElementPattern = z.infer<typeof ElementPatternSchema>;

/** Schema for metrics collected during HTML cleaning */
export const HTMLCleaningMetricsSchema = z
  .object({
    inputSize: z.number(),
    outputSize: z.number(),
    compressionRatio: z.number(),
  })
  .strict();

/**
 * Metrics collected during HTML cleaning and sanitization.
 *
 * @property inputSize - Size of input HTML in bytes
 * @property outputSize - Size of cleaned HTML in bytes
 * @property compressionRatio - Ratio of output/input size
 */

export type HTMLCleaningMetrics = z.infer<typeof HTMLCleaningMetricsSchema>;

/** Schema for the result of HTML cleaning operation */
export const HTMLCleaningResultSchema = z
  .object({
    html: z.string(),
    metrics: HTMLCleaningMetricsSchema.optional(),
  })
  .strict();

/**
 * Result of HTML cleaning and sanitization.
 *
 * @property html - Cleaned HTML content
 * @property metrics - Optional metrics collected during cleaning
 */
export type HTMLCleaningResult = z.infer<typeof HTMLCleaningResultSchema>;
