import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from '@/config';
import { z } from 'zod';

// Define a schema for file validation
export const fileSchema = z.object({
  size: z
    .number()
    .max(
      MAX_FILE_SIZE,
      `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`,
    ),
  type: z.string().refine((type) => ALLOWED_FILE_TYPES.includes(type), {
    message: 'File type not supported',
  }),
});

// Define schema for file upload request
export const uploadRequestSchema = z.object({
  filePath: z.string().min(1, 'File path is required'),
  fileSize: z.number().min(1, 'File size is required'),
  contentType: z
    .string()
    .min(1, 'Content type is required')
    .refine((type) => ALLOWED_FILE_TYPES.includes(type), {
      message: 'Invalid file type',
    }),
});
