import { schemas } from '@llml/api-types';
import { z } from 'zod';
export { schemas as crawlerSchemas } from '@llml/api-types';
// import type { DeepPartial } from 'ai';

export const PuppeteerOptionsSchema = z.object({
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
});

export const ContentFormatSchema = z.enum(['raw', 'cleanedHTML', 'markdown']);

export const MetadataOptionsSchema = z.object({
  title: z.boolean().optional(),
  description: z.boolean().optional(),
  language: z.boolean().optional(),
  canonical: z.boolean().optional(),
  robots: z.boolean().optional(),
  author: z.boolean().optional(),
  keywords: z.boolean().optional(),
  openGraph: z.boolean().optional(),
  twitter: z.boolean().optional(),
});

export const LinkExtractionOptionsSchema = z.object({
  includeInternal: z.boolean().optional(), // Include links from same domain
  includeExternal: z.boolean().optional(), // Include links from other domains
  includeMedia: z.boolean().optional(), // Include media files (images, videos, docs)
  excludePatterns: z.array(z.string()).optional(), // Regex patterns to exclude URLs
  removeQueryParams: z.boolean().optional(), // Remove query parameters from URLs
});

export const TurndownOptionsSchema = z.object({
  headingStyle: z.enum(['setext', 'atx']).optional(),
  horizontalRule: z.string().optional(),
  bulletListMarker: z.enum(['-', '+', '*']).optional(),
  codeBlockStyle: z.enum(['indented', 'fenced']).optional(),
  fence: z.enum(['```', '~~~']).optional(),
  emDelimiter: z.enum(['_', '*']).optional(),
  strongDelimiter: z.enum(['__', '**']).optional(),
  linkStyle: z.enum(['inlined', 'referenced']).optional(),
  linkReferenceStyle: z.enum(['full', 'collapsed', 'shortcut']).optional(),
  preformattedCode: z.boolean().optional(),
});

export const HTMLCleaningOptionsSchema = z.object({
  allowedHTMLTags: z.array(z.string()).optional(),
  disallowedHTMLTags: z.array(z.string()).optional(),
  extractMainContent: z.boolean().optional(),
  documentBaseUrl: z.string().optional(),
  removeBase64Images: z.boolean().optional(),
});

export const ContentProcessingOptionsSchema = z.object({
  format: z.array(ContentFormatSchema).optional().default(['markdown']),
  metadata: MetadataOptionsSchema.optional(),
  links: LinkExtractionOptionsSchema.optional(),
  includeTimings: z.boolean().optional(),
  includePageMetrics: z.boolean().optional(),
  includeHtmlCleaningMetrics: z.boolean().optional(),
  markdown: TurndownOptionsSchema.optional(),
  htmlCleaning: HTMLCleaningOptionsSchema.optional(),
});

export const LLMLCrawlOptionsSchema = z.object({
  puppeteerOptions: PuppeteerOptionsSchema.optional(),
  contentProcessingOptions: ContentProcessingOptionsSchema.optional(),
});

export const LLLMLCrawlSchema = z.object({
  url: z.string(),
  crawlOptions: LLMLCrawlOptionsSchema,
});

export const fullLLMLCrawlSchema = schemas.CrawlRequestBodySchema;

// export type PartialInquiry = DeepPartial<typeof llmlCrawlSchema>;
