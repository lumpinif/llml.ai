import { contentHandlersByArtifactKind } from '@/components/artifact/handler/content-handler';
import { artifactKinds } from '@/types/artifact/type';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import { type LinksTree, linkOptionsSchema } from '@llml-browser/types';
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
      'When you need to fetch information from a specific URL or extract all the links and pages, use this tool. The tool should be always used to provide artifact data or sidebar data for browser artifact. It returns a comprehensive site map with links categorized as internal, external, and media (images, videos, documents). It also includes metadata about the site and can optionally include the cleaned HTML content. Use this tool to understand the structure of a website, find important pages, or analyze the relationships between different parts of a site. You need to provide the kind as `browser` for this tool. RawHtml and CleanedHtml options should be enabled as `true` as default in the request. If there is an error just kindly inform what the error is, if the url is unreachable or invalid please ask user to check the url again or provide a valid url. No need to return the list of links to user unless it is asked explicitly by user.',
    parameters: linkToolSchema,
    execute: async ({ url, kind, ...options }) => {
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

      // Create a trimmed version of the response by excluding HTML content and metaFiles
      const trimmedResponse = linkPostResponse
        ? {
            ...linkPostResponse,
            rawHTML: undefined,
            cleanedHtml: undefined,
            metaFiles: undefined,
            // If there's a tree structure, we need to recursively clean it as well
            tree: linkPostResponse.tree
              ? {
                  ...linkPostResponse.tree,
                  data: linkPostResponse.tree.data
                    ? cleanTreeData(linkPostResponse.tree.data)
                    : undefined,
                }
              : undefined,
          }
        : undefined;

      return {
        id,
        url: validUrl,
        kind,
        content: `A link map has been fetched and here is the result for ${validUrl} : ${JSON.stringify(trimmedResponse)}`,
      };
    },
  });

// Helper function to recursively clean tree data by removing HTML content
function cleanTreeData(node: LinksTree): LinksTree {
  if (!node) return node;

  const cleanedNode: LinksTree = {
    ...node,
    cleanedHtml: undefined,
    // Recursively clean children if they exist
    children: node.children?.map(cleanTreeData),
  };

  return cleanedNode;
}
