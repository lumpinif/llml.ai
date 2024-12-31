'use client';
import { useSearchParams } from 'next/navigation';

const ensureHttps = (url: string): string => {
  if (!url) return '';
  return url.startsWith('http://') || url.startsWith('https://')
    ? url
    : `https://${url}`;
};

export default function UrlPreviewClient() {
  const searchParams = useSearchParams();
  const urlToCrawl = ensureHttps(searchParams.get('url') || '');

  return (
    <div className="flex h-full flex-col items-center justify-center">
      <div className="w-fit max-w-4xl p-4">
        <h1 className="mb-4 font-semibold text-xl">
          URL Preview Client Component
        </h1>
        <div className="rounded-lg bg-muted/50 p-4">
          <p className="mb-2 text-muted-foreground text-sm">
            Do you need to crawl this url?
          </p>
          <a
            rel="noreferrer noopener"
            target="_blank"
            href={urlToCrawl}
            className="mt-2 text-muted-foreground text-xs hover:text-foreground hover:underline"
          >
            {urlToCrawl}
          </a>
        </div>
      </div>
    </div>
  );
}
