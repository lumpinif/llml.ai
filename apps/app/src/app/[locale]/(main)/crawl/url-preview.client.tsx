'use client';
import { validateAndTransformUrl } from '@/utils/url-validator-transformer';
import { useSearchParams } from 'next/navigation';

export default function UrlPreviewClient() {
  const searchParams = useSearchParams();
  console.log('🚀 ~ searchParams:', searchParams.get('url'));
  const urlResult = validateAndTransformUrl(searchParams.get('url'));
  const urlToCrawl = urlResult.success ? urlResult.data : '';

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
          {!urlResult.success && (
            <p className="mt-2 text-destructive text-xs">{urlResult.error}</p>
          )}
        </div>
      </div>
    </div>
  );
}
