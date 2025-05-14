import { contentHandlersByArtifactKind } from '@/components/artifact/handler/content-handler';
import { artifactKinds } from '@/types/artifact/type';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import { readOptionsSchema } from '@llml-browser/types';
import { type DataStreamWriter, tool } from 'ai';
import { z } from 'zod';
import { generateUUID } from '../id-generator';

type LLMLReadToolProps = {
  chatId: string;
  dataStream: DataStreamWriter;
  isGuest: boolean;
  userId: string;
  toolName?: string;
};

const readToolSchema = readOptionsSchema.extend({
  kind: z.enum(artifactKinds),
  // rawHtml is optional and defaults to false
  rawHtml: z.boolean().default(false),
});

export const LLMLReadTool = ({
  dataStream,
  chatId,
  isGuest,
  userId,
  toolName = 'llml-read',
}: LLMLReadToolProps) =>
  tool({
    description:
      'Use this tool for fast reading metadata, markdown content of main content, cleaned HTML content, and raw HTML content from a URL. By default, rawHtml is set to False. DO NOT set rawHtml: true unless the request URL is a .txt file or ends with .txt, or if the user explicitly asks for raw HTML. You need to provide the kind as browser for this tool. If there is an error, kindly inform the user what the error is. If the URL is unreachable or invalid, please ask the user to check the URL again or provide a valid one.',
    parameters: readToolSchema,
    execute: async ({ url, kind, rawHtml, ...options }) => {
      const validationResult = validateAndTransformUrl(url);
      const validUrl = validationResult.data as string;
      const id = generateUUID();

      if (!validationResult.success) {
        return {
          id,
          url,
          kind,
          content: `Invalid URL: ${validationResult.error}`,
        };
      }

      dataStream.writeData({
        type: 'tool-name',
        content: toolName,
      });

      dataStream.writeData({
        type: 'id',
        content: id,
      });

      dataStream.writeData({
        type: 'url',
        content: validUrl,
      });

      const documentHandler = contentHandlersByArtifactKind.find(
        (documentHandlerByArtifactKind) =>
          documentHandlerByArtifactKind.kind === kind,
      );

      if (!documentHandler) {
        return {
          id,
          url,
          kind,
          content: `No document handler found for kind: ${kind}`,
        };
      }

      const readPostResponse = await documentHandler.onReadPostResponse?.({
        id,
        url: validUrl,
        dataStream,
        toolOptions: { ...options, rawHtml },
        user_id: userId,
        chat_id: chatId,
        isGuest: isGuest,
      });

      dataStream.writeData({
        type: 'finish',
        content: 'Read tool finished',
      });

      // Create a trimmed version of the response by excluding HTML content and metaFiles
      const trimmedResponse = readPostResponse
        ? {
            ...readPostResponse,
            rawHTML: undefined,
            cleanedHtml: undefined,
            metaFiles: undefined,
          }
        : undefined;

      return {
        id,
        url: validUrl,
        kind,
        type: 'llml-read tool response',
        content: `Read response for ${validUrl} has been fetched.`,
        data: trimmedResponse,
      };
    },
  });
