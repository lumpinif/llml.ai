import { contentHandlersByArtifactKind } from '@/components/artifact/handler/content-handler';
import { artifactKinds } from '@/types/artifact/type';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import { type LinksTree, linksOptionsSchema } from '@llml-browser/types';
import { getUserCached } from '@llml/supabase/queries';
import { type DataStreamWriter, tool } from 'ai';
import { z } from 'zod';
import { generateUUID } from '../id-generator';

type LLMLLinksToolProps = {
  chatId: string;
  dataStream: DataStreamWriter;
};

const linksToolSchema = linksOptionsSchema.extend({
  kind: z.enum(artifactKinds),
});

export const LLMLLinksTool = ({ dataStream, chatId }: LLMLLinksToolProps) =>
  tool({
    description:
      'When you need to fetch information from a specific URL or extract all the links and pages, use this tool. The tool should be always used to provide artifact data or sidebar data for browser artifact. It returns a comprehensive site map with links in tree structure as well as categorized extractedLinks as internal, external, and media (images, videos, documents). It also includes metadata about the site and can optionally include the cleaned HTML content. Use this tool to understand the structure of a website, find important pages, or analyze the relationships between different parts of a site. You need to provide the kind as `browser` for this tool. If there is an error just kindly inform what the error is, if the url is unreachable or invalid please ask user to check the url again or provide a valid url. No need to return the list of links to user unless it is asked explicitly by user.',
    parameters: linksToolSchema,
    execute: async ({ url, kind, ...options }) => {
      const {
        data: { user },
      } = await getUserCached();

      let user_id: string | undefined;
      let is_guest = false;

      if (!user) {
        //!! THIS IS ONLY TEMPORARY, CREATE GUEST USER ID IN CHAT.TSX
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

      const linkPostResponse = await documentHandler.onLinksPostResponse?.({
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
        content: 'Links tool finished',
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
              ? cleanTreeData(linkPostResponse.tree)
              : undefined,
          }
        : undefined;

      return {
        id,
        url: validUrl,
        kind,
        type: 'llml-links tool response',
        content: `A link map has been fetched for ${validUrl}`,
        data: trimmedResponse,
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
