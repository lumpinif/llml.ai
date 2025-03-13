'use client';

import { useArtifacts } from '@/components/artifacts/artifacts-context';
import { useVirtualBrowser } from '@/components/artifacts/virtual-browser';
import type { CrawlResponse, ErrorIssue } from '@/types/crawler';
import { validateAndTransformUrl } from '@/utils/url-validator-transformer';
import { Button } from '@llml/ui/components/ui/button';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function UrlPreviewClient() {
  const searchParams = useSearchParams();
  const urlResult = validateAndTransformUrl(searchParams.get('url'));
  const urlToCrawl = urlResult.success ? urlResult.data : '';
  const [isCrawling, setIsCrawling] = useState(false);
  const [crawlResult, setCrawlResult] = useState<CrawlResponse | null>(null);

  // Get artifacts context for showing the panel
  const { showArtifacts } = useArtifacts();

  // Get virtual browser context for setting crawl data
  const { setCrawlData } = useVirtualBrowser();

  // Auto-crawl when URL is provided and valid
  useEffect(() => {
    if (urlResult.success && urlToCrawl) {
      handleCrawl();
    }
  }, [urlToCrawl]);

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

      const response = await fetch('/api/llml/browse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ urls: [urlToCrawl] }),
      });

      const data = await response.json();

      if (data.error) {
        const errorMessages = data.error.issues
          .map((issue: ErrorIssue) => issue.message)
          .filter(Boolean)
          .join('\n');
        throw new Error(errorMessages || 'Failed to crawl URL');
      }

      // Set the crawl result in local state
      setCrawlResult(data);

      // Update the virtual browser with the crawl data
      setCrawlData(data);

      // Show the artifacts panel with the virtual browser
      showArtifacts();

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
          {crawlResult && (
            <div className="mt-4">
              <h2 className="mb-2 font-medium text-sm">Content Preview:</h2>
              <pre className="whitespace-pre-wrap text-wrap rounded bg-muted p-4 text-xs">
                {JSON.stringify(crawlResult, null, 2)}
              </pre>
              <p className="mt-2 text-xs text-muted-foreground">
                The full content is available in the Virtual Browser panel.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
