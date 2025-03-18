import { z } from 'zod';
import { HTMLCleaningOptionsSchema } from '../html-cleaning/types';
import {
  ExtractedLinksSchema,
  LinkExtractionOptionsSchema,
} from '../link-service/types';
import {
  MetadataOptionsSchema,
  PageMetadataSchema,
} from '../metadata-service/types';

export type BrowsePostResponse = {
  requestDuration: string;
  successful: Array<BrowseSuccessfulResponse>;
  failed: Array<BrowseErrorResponse>;
};

export type BrowseErrorResponse = {
  success: boolean;
  url: string;
  error: string;
};

export interface BrowseSuccessfulResponse {
  success: boolean;
  url: string;
  status?: number;
  completedTimestamp: string;
  browserSessionId: string;
  data?: DataFormats;
}

const DataFormatsSchema = z.object({
  markdown: z.string().optional(),
  rawHtml: z.string().optional(),
  cleanedHtml: z.string().optional(),
  links: ExtractedLinksSchema.optional(),
  metadata: PageMetadataSchema.optional(),
});

export type DataFormats = z.infer<typeof DataFormatsSchema>;

export const DataFormatsEnum = z.enum([
  'markdown',
  'rawHtml',
  'cleanedHtml',
  'links',
  'metadata',
]);

export const BrowseOptionsSchema = z.object({
  formats: z
    .array(DataFormatsEnum)
    .optional()
    .default(['markdown', 'metadata']),
  metadataOptions: MetadataOptionsSchema.optional(),
  linksOptions: LinkExtractionOptionsSchema.optional(),
  cleanedHtmlOptions: HTMLCleaningOptionsSchema.optional(),
});

export type BaseBrowseOptions = z.infer<typeof BrowseOptionsSchema>;

export const browsePostSchema = z.object({
  urls: z.array(z.string().url()).min(1).max(8),
  ...BrowseOptionsSchema.shape,
});
