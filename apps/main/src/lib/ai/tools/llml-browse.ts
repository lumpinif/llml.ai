import { LLML_API_URL } from '@/config/site';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import {
  BrowseOptionsSchema,
  type BrowsePostResponse,
} from '@llml-browser/types';
import { type DataStreamWriter, tool } from 'ai';
import { z } from 'zod';

type LLMLBrowseToolProps = {
  dataStream: DataStreamWriter;
};

const browsePostSchema = z.object({
  urls: z.array(z.string()).min(1).max(8),
  ...BrowseOptionsSchema.shape,
});

export const LLMLBrowseTool = ({ dataStream }: LLMLBrowseToolProps) =>
  tool({
    description:
      'Use LLML Browsing tool to extract web content from URLs in AI-friendly formats. This tool leverages the most advanced browser automation tools to intelligently crawl websites and transform their content. Features include:\r\n\r\n- Process up to 8 URLs in a single request with parallel processing\r\n- Returns content in multiple formats (markdown, HTML, metadata, links)\r\n- Handles validation and reports which URLs failed and why\r\n- Optimizes browser sessions for performance\r\n\r\nSuccessful responses include LLM-friendly markdown content by default, along with metadata like title, description, and favicon. Failed responses include detailed error information. Use this tool to retrieve accurate, formatted web content to answer user questions about websites, documentation, or online resources.',
    parameters: browsePostSchema,
    execute: async ({ urls, ...options }) => {
      // const useLLML = process.env.LLML_API_KEY;
      if (!urls || urls.length === 0) {
        throw new Error('No URLs provided');
      }
      if (urls.length > 8) {
        throw new Error('Too many URLs provided');
      }

      const validUrlsResult = urls.map((url) => ({
        originalUrl: url,
        validationResult: validateAndTransformUrl(url),
      }));

      const validUrls = validUrlsResult
        .filter((item) => item.validationResult.success)
        .map((item) => item.validationResult.data as string);

      const invalidUrls = validUrlsResult
        .filter((item) => !item.validationResult.success)
        .map((item) => ({
          url: item.originalUrl as string,
          error: item.validationResult.error as string,
        }));

      if (validUrls.length === 0) {
        throw new Error('All URLs are invalid');
      }

      dataStream.writeData({
        type: 'validUrls',
        content: validUrls,
      });

      dataStream.writeData({
        type: 'invalidUrls',
        content: invalidUrls,
      });

      dataStream.writeData({
        type: 'browseOptions',
        content: options,
      });

      try {
        const response = await fetch(`${LLML_API_URL}/browse`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            urls: validUrls,
            ...options,
          }),
        });

        if (!response.ok) {
          dataStream.writeData({
            type: 'response error',
            content: `Browse request failed: ${response.statusText}`,
          });
          throw new Error(`Browse request failed: ${response.statusText}`);
        }

        //TODO: UPDATE BROWSE RESPONSE TYPES
        const result = (await response.json()) as BrowsePostResponse;
        // const successfulResults = result.successful;
        // const failedResults = result.failed;
        // const requestDuration = result.requestDuration;

        // ?? CHECK IF WE NEED THIS
        // if (!result.successful) {
        //   // throw new Error(
        //   //   `All Browse jobs failed: ${JSON.stringify(failedResults)}`,
        //   // );
        //   return result
        // }

        dataStream.writeData({
          type: 'finish',
          content: 'Browse job completed successfully',
        });

        return result;
      } catch (error) {
        console.error('Browse tool error:', error);
        return null;
      }
    },
  });
