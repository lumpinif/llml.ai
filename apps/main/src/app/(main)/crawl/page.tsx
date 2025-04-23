import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import { Suspense } from 'react';
import UrlPreviewClient from './components/url-preview.client';

interface CrawlPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CrawlPage({ searchParams }: CrawlPageProps) {
  const url = (await searchParams).url as string;
  const validUrl = validateAndTransformUrl(url);

  // if (!url || !validUrl.success) redirect('/?tab=crawl');

  return (
    <>
      <Suspense fallback={'loading...'}>
        <p>{validUrl.error && validUrl.error}</p>
        <UrlPreviewClient />
      </Suspense>
    </>
  );
}
