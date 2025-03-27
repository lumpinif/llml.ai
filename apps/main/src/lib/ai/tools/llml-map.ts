import { contentHandlersByArtifactKind } from '@/components/artifact/handler/content-handler';
import { artifactKinds } from '@/types/artifact/type';
import { mapOptionsSchema } from '@/types/map/types';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import { type DataStreamWriter, type JSONValue, tool } from 'ai';
import { z } from 'zod';
import { generateUUID } from '../id-generator';

type LLMLMapToolProps = {
  dataStream: DataStreamWriter;
};

const mapToolSchema = mapOptionsSchema.extend({
  kind: z.enum(artifactKinds),
});

export const LLMLMapTool = ({ dataStream }: LLMLMapToolProps) =>
  tool({
    description:
      'Use LLML Map tool to generate a site map from a URL. This tool analyzes websites and creates a structured map of their content. Features include:\n\n- Extract internal and external links from a website\n- Generate a hierarchical site map with customizable depth (up to 3 levels)\n- Retrieve metadata about the website (title, description, etc.)\n- Extract robots.txt and sitemap.xml content\n- Provide cleaned HTML content\n\nThe tool returns a comprehensive site map with links categorized as internal, external, and media (images, videos, documents). It also includes metadata about the site and can optionally include the cleaned HTML content. Use this tool to understand the structure of a website, find important pages, or analyze the relationships between different parts of a site. You need to provide the kind as `browser` for this tool.',
    parameters: mapToolSchema,
    execute: async ({ url, kind, ...options }) => {
      const validationResult = validateAndTransformUrl(url);
      if (!validationResult.success) {
        throw new Error(`Invalid URL: ${validationResult.error}`);
      }
      const validUrl = validationResult.data as string;
      const id = generateUUID();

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
        throw new Error(`No document handler found for kind: ${kind}`);
      }

      const result = await documentHandler.onCreateContent({
        id,
        url: validUrl,
        dataStream,
        toolOptions: options,
      });

      dataStream.writeData({
        id,
        url: validUrl,
        type: 'browser-sidebar',
        content: result as JSONValue,
      });

      dataStream.writeData({
        type: 'finish',
        content: 'Map tool finished',
      });

      return {
        id,
        url: validUrl,
        kind,
        content: 'A map has been fetched and is now visible to the user.',
      };
    },
  });
