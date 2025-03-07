'use client';

import type { CrawlResponse, ErrorIssue } from '@/types/crawler';
import { validateAndTransformUrl } from '@/utils/url-validator-transformer';
import { Button } from '@llml/ui/components/ui/button';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export default function UrlPreviewClient() {
  const searchParams = useSearchParams();
  const urlResult = validateAndTransformUrl(searchParams.get('url'));
  const urlToCrawl = urlResult.success ? urlResult.data : '';
  const [isCrawling, setIsCrawling] = useState(false);
  const [crawlResult, setCrawlResult] = useState<CrawlResponse | null>(null);

  const handleCrawl = async () => {
    if (!urlResult.success || !urlToCrawl) {
      toast.error('Invalid URL', {
        description: urlResult.error,
      });
      return;
    }

    try {
      setIsCrawling(true);
      setCrawlResult(null);

      const response = await fetch('/api/llml/crawl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: urlToCrawl }),
      });

      const data: CrawlResponse = await response.json();

      if (data.error) {
        const errorMessages = data.error.issues
          .map((issue: ErrorIssue) => issue.message)
          .filter(Boolean)
          .join('\n');
        throw new Error(errorMessages || 'Failed to crawl URL');
      }

      setCrawlResult(data);
      toast.success(data.message || 'URL crawled successfully');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to crawl URL',
      );
    } finally {
      setIsCrawling(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="w-fit max-w-4xl p-4">
        <h1 className="mb-4 font-semibold text-xl">URL Preview Client</h1>

        {/* URL Preview Section */}
        <div className="rounded-lg bg-card p-4">
          <p className="mb-2 text-muted-foreground text-sm">
            Do you want to crawl this URL?
          </p>
          <a
            rel="noreferrer noopener"
            target="_blank"
            href={urlToCrawl}
            className="mt-2 text-muted-foreground text-xs hover:text-foreground hover:underline"
          >
            {urlToCrawl}
          </a>
          {!urlResult.success && (
            <p className="mt-2 text-destructive text-xs">{urlResult.error}</p>
          )}

          <div className="mt-4">
            <Button
              onClick={handleCrawl}
              disabled={!urlResult.success || isCrawling}
              className="w-full"
            >
              {isCrawling ? 'Crawling...' : 'Start Crawling'}
            </Button>
          </div>

          {/* Result Section */}
          {crawlResult?.result &&
            'content' in crawlResult.result &&
            crawlResult.result.content?.markdown && (
              <div className="mt-4">
                <h2 className="mb-2 font-medium text-sm">Content Preview:</h2>
                <pre className="whitespace-pre-wrap text-wrap rounded bg-muted p-4 text-xs">
                  {crawlResult.result.content.markdown}
                </pre>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
