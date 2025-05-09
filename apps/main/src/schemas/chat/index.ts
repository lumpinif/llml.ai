import { ALLOWED_FILE_TYPES, CHAT_CONFIG } from '@/config';
import { isSupportedModel } from '@/lib/ai/models';
import { z } from 'zod';

const textPartSchema = z.object({
  text: z.string().min(1).max(CHAT_CONFIG.MESSAGE_MAX_LENGTH),
  type: z.enum(['text']),
});

export const chatPostRequestBodySchema = z
  .object({
    chatId: z.string().uuid(),
    visibilityType: z.enum(['private', 'public']),
    message: z.object({
      id: z.string().uuid(),
      createdAt: z.coerce.date(),
      role: z.enum(['user']),
      /* content will soon be deprecated, keep it for backward compatibility */
      content: z.string().max(CHAT_CONFIG.MESSAGE_MAX_LENGTH).default(''),
      parts: z.array(textPartSchema),
      experimental_attachments: z
        .array(
          z.object({
            url: z.string().url(),
            name: z.string().min(1).max(CHAT_CONFIG.MESSAGE_MAX_LENGTH),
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
  })
  /* content will soon be deprecated, transform it with text part value for current db records reference, this is optional */
  .transform((msg) => ({
    ...msg,
    message: {
      ...msg.message,
      content:
        msg.message.content && msg.message.content.length > 0
          ? msg.message.content
          : msg.message.parts
              .filter((p) => p.type === 'text')
              .map((p) => p.text)
              .join(''),
    },
  }));

export type ChatPostRequestBody = z.infer<typeof chatPostRequestBodySchema>;
