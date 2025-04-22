import { contentHandlersByArtifactKind } from '@/components/artifact/handler/content-handler';
import { artifactKinds } from '@/types/artifact/type';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import { readOptionsSchema } from '@llml-browser/types';
import { getUserCached } from '@llml/supabase/queries';
import { type DataStreamWriter, tool } from 'ai';
import { z } from 'zod';
import { generateUUID } from '../id-generator';

type LLMLReadToolProps = {
  chatId: string;
  dataStream: DataStreamWriter;
};

const readToolSchema = readOptionsSchema.extend({
  kind: z.enum(artifactKinds),
});

export const LLMLReadTool = ({ dataStream, chatId }: LLMLReadToolProps) =>
  tool({
    description:
      'Use this tool for fast reading metadata, markdown content of main content, cleaned HTML content, and raw HTML content from a URL. You need to provide the kind as `browser` for this tool. If there is an error just kindly inform what the error is, if the url is unreachable or invalid please ask user to check the url again or provide a valid url.',
    parameters: readToolSchema,
    execute: async ({ url, kind, ...options }) => {
      const {
        data: { user },
      } = await getUserCached();

      let user_id: string | undefined;
      let is_guest = false;

      if (!user) {
        //!! THIS IS ONLY TEMPORARY
        // create a guest user
        is_guest = true;
        user_id = generateUUID();
      } else {
        user_id = user.id;
      }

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
        type: 'kind',
        content: kind,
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
        toolOptions: options,
        user_id,
        chat_id: chatId,
        is_guest,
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
