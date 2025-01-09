import { Suspense } from 'react';
import UrlPreviewClient from './components/url-preview.client';

export default async function CrawlPage() {
  return (
    <>
      <Suspense fallback={'loading...'}>
        <UrlPreviewClient />
      </Suspense>
    </>
  );
}
