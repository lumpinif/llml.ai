import { LLLMLCrawlSchema } from '@/schema/llml-crawler';

// import type { CrawlResponse } from '@/types/crawler';
import { type DataStreamWriter, tool } from 'ai';

type LLMLCrawlToolProps = {
  dataStream: DataStreamWriter;
};

export const LLMLBrowseTool = ({ dataStream }: LLMLCrawlToolProps) =>
  tool({
    description:
      'Use LLML Browsing tool to crawl and browse the website content from the url. It can return successful and failed results. The successful result contains LLM-friendly Markdown content, and you can directly return the original Markdown content to user. You can use this tool to get information from the website to answer user questions. If you get a failed result, you can let user know which one failed and why.',
    parameters: LLLMLCrawlSchema,
    execute: async ({ url, crawlOptions }) => {
      // const useLLML = process.env.LLML_API_KEY;
      dataStream.writeData({
        type: 'url',
        content: url,
      });

      dataStream.writeData({
        type: 'crawlOptions',
        content: crawlOptions,
      });

      try {
        const response = await fetch('https://api.llml.ai/browse', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            urls: [url],
          }),
        });

        if (!response.ok) {
          dataStream.writeData({
            type: 'response error',
            content: `Browse request failed: ${response.statusText}`,
          });
          throw new Error(`Browse request failed: ${response.statusText}`);
        }

        const result = await response.json();
        const successfulResult = result.successful;
        const failedResult = result.failed;

        if (!result || result.error) {
          throw new Error(
            `Browse job failed: ${result.error?.name || JSON.stringify(result.error?.issues, null, 2) || result.error?.issues[0]?.message}`,
          );
        }

        dataStream.writeData({
          type: 'finish',
          content: '',
        });

        return {
          jobId: result.jobId,
          status: result.status,
          result: { successfulResult, failedResult },
        };
      } catch (error) {
        console.error('Browse error:', error);
        return null;
      }
    },
  });
