import { contentHandlersByArtifactKind } from '@/components/artifact/handler/content-handler';
import { artifactKinds } from '@/types/artifact/type';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import { linkOptionsSchema } from '@llml-browser/types';
import { type DataStreamWriter, tool } from 'ai';
import { z } from 'zod';
import { generateUUID } from '../id-generator';

type LLMLLinkToolProps = {
  dataStream: DataStreamWriter;
};

const linkToolSchema = linkOptionsSchema.extend({
  kind: z.enum(artifactKinds),
});

export const LLMLLinkTool = ({ dataStream }: LLMLLinkToolProps) =>
  tool({
    description:
      'Use LLML Link tool to generate a site map from a URL. This tool analyzes websites and creates a structured map of links of a website. Features include:\n\n- Extract internal and external links from a website\n- Generate a hierarchical site map as exhaustive as possible\n- Retrieve metadata about the website (title, description, etc.)\n- Extract robots.txt and sitemap.xml content\n- Provide cleaned HTML content\n\nThe tool returns a comprehensive site map with links categorized as internal, external, and media (images, videos, documents). It also includes metadata about the site and can optionally include the cleaned HTML content. Use this tool to understand the structure of a website, find important pages, or analyze the relationships between different parts of a site. You need to provide the kind as `browser` for this tool. If user asked for cleanedHtml you should enable the cleanedHtml option in the request. If there is an error just kindly inform what the error is, if the url is unreachable or invalid please ask user to check the url again or provide a valid url.',
    parameters: linkToolSchema,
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

      const linkPostResponse = await documentHandler.onUpdateBrowserSidebar?.({
        id,
        url: validUrl,
        dataStream,
        toolOptions: options,
      });

      dataStream.writeData({
        type: 'finish',
        content: 'Link tool finished',
      });

      return {
        id,
        url: validUrl,
        kind,
        content: `A link map has been fetched and here is the result for ${validUrl} : ${JSON.stringify(linkPostResponse)}`,
      };
    },
  });
