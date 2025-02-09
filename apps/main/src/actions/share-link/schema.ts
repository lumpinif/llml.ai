import { z } from 'zod';

export const shareLinkSchema = z.object({
  baseUrl: z.string(),
  sharedBy: z.string(),
});
