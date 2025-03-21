import { type MapPostResponse, mapOptionsSchema } from '@/types/map/types';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import { type DataStreamWriter, tool } from 'ai';

type LLMLMapToolProps = {
  dataStream: DataStreamWriter;
};

export const LLMLMapTool = ({ dataStream }: LLMLMapToolProps) =>
  tool({
    description:
      'Use LLML Map tool to generate a site map from a URL. This tool analyzes websites and creates a structured map of their content. Features include:\n\n- Extract internal and external links from a website\n- Generate a hierarchical site map with customizable depth (up to 3 levels)\n- Retrieve metadata about the website (title, description, etc.)\n- Extract robots.txt and sitemap.xml content\n- Provide cleaned HTML content\n\nThe tool returns a comprehensive site map with links categorized as internal, external, and media (images, videos, documents). It also includes metadata about the site and can optionally include the cleaned HTML content. Use this tool to understand the structure of a website, find important pages, or analyze the relationships between different parts of a site.',
    parameters: mapOptionsSchema,
    execute: async ({ url, ...options }) => {
      if (!url) {
        throw new Error('No URL provided');
      }

      const validationResult = validateAndTransformUrl(url);

      if (!validationResult.success) {
        throw new Error(`Invalid URL: ${validationResult.error}`);
      }

      const validUrl = validationResult.data as string;

      dataStream.writeData({
        type: 'validUrl',
        content: validUrl,
      });

      dataStream.writeData({
        type: 'mapOptions',
        content: options,
      });

      try {
        const response = await fetch('https://api.llml.ai/map', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: validUrl,
            ...options,
          }),
        });

        if (!response.ok) {
          dataStream.writeData({
            type: 'response error',
            content: `Map request failed: ${response.statusText}`,
          });
          throw new Error(`Map request failed: ${response.statusText}`);
        }

        const result = (await response.json()) as MapPostResponse;

        if (result.status === 'failed') {
          dataStream.writeData({
            type: 'error',
            content: result.error,
          });
          // ? should we return the failed response instead of throwing error
          // throw new Error(`Map job failed: ${result.error}`);
          return result;
        }

        dataStream.writeData({
          type: 'finish',
          content: 'Map job completed successfully',
        });

        return result;
      } catch (error) {
        console.error('Map tool error:', error);
        return null;
      }
    },
  });
