import { LLLMLCrawlSchema } from '@/schema/llml-crawler';

import type { CrawlResponse } from '@/types/crawler';
import { type DataStreamWriter, tool } from 'ai';

type LLMLCrawlToolProps = {
  dataStream: DataStreamWriter;
};

export const LLMLCrawlTool = ({ dataStream }: LLMLCrawlToolProps) =>
  tool({
    description:
      'Use LLML Crawling tool to crawl the website content from the url.',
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
        const response = await fetch('https://api.llml.ai/crawl', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url,
            crawlOptions,
          }),
        });

        if (!response.ok) {
          dataStream.writeData({
            type: 'response error',
            content: `Crawl request failed: ${response.statusText}`,
          });
          throw new Error(`Crawl request failed: ${response.statusText}`);
        }

        const data: CrawlResponse = await response.json();

        if (!data || !data.result || data.error) {
          throw new Error(
            `Crawl job failed: ${data.error?.name || JSON.stringify(data.error?.issues, null, 2) || data.error?.issues[0]?.message}`,
          );
        }

        dataStream.writeData({
          type: 'finish',
          content: '',
        });

        return {
          jobId: data.jobId,
          status: data.status,
          result: data.result,
        };
      } catch (error) {
        console.error('Crawl error:', error);
        return null;
      }
    },
  });
