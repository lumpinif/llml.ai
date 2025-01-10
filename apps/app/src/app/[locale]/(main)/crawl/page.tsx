import { validateAndTransformUrl } from '@/utils/url-validator-transformer';
import { AutosizeTextarea } from '@llml/ui/components/autosize-textarea';
import { Suspense } from 'react';
import UrlPreviewClient from './components/url-preview.client';

interface CrawlPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CrawlPage({ searchParams }: CrawlPageProps) {
  const url = (await searchParams).url as string;
  const validUrl = validateAndTransformUrl(url);

  if (!url || !validUrl.success)
    return (
      <div className="border">
        <CrawlForm />
      </div>
    );

  return (
    <>
      <Suspense fallback={'loading...'}>
        <p>{validUrl.error && validUrl.error}</p>
        <UrlPreviewClient />
      </Suspense>
    </>
  );
}

function CrawlForm() {
  return (
    <form className="mx-auto flex min-w-64 flex-1 flex-col gap-2 p-2 sm:p-8">
      <div>
        <h1 className="mt-24 text-center font-bold text-4xl tracking-tight">
          Which website can I help you read?
        </h1>
      </div>
      <div className="mt-8 flex flex-col gap-2">
        <AutosizeTextarea
          name="url"
          maxHeight={200}
          className="container mx-auto max-w-4xl rounded-xl"
          placeholder="https://example.com"
        />
      </div>
    </form>
  );
}
