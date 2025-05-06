import { ALLOWED_FILE_TYPES, CHAT_CONFIG } from '@/config';
import { isSupportedModel } from '@/lib/ai/models';
import { z } from 'zod';

const textPartSchema = z.object({
  text: z.string().min(1).max(2000),
  type: z.enum(['text']),
});

export const chatPostRequestBodySchema = z.object({
  chatId: z.string().uuid(),
  visibilityType: z.enum(['private', 'public']),
  message: z.object({
    id: z.string().uuid(),
    createdAt: z.coerce.date(),
    role: z.enum(['user']),
    content: z.string().min(1).max(CHAT_CONFIG.MESSAGE_MAX_LENGTH),
    parts: z.array(textPartSchema),
    experimental_attachments: z
      .array(
        z.object({
          url: z.string().url(),
          name: z.string().min(1).max(2000),
          contentType: z
            .string()
            .refine((type) => ALLOWED_FILE_TYPES.includes(type), {
              message: 'File type not supported',
            }),
        }),
      )
      .optional(),
  }),
  selectedModelId: z.string().refine((model) => isSupportedModel(model), {
    message: 'Model not supported',
  }),
});

export type ChatPostRequestBody = z.infer<typeof chatPostRequestBodySchema>;
