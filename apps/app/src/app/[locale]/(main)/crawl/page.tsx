import { Suspense } from "react";
import UrlPreviewClient from "./url-preview.client";

export default async function CrawlPage() {
  return (
    <>
      <Suspense fallback={"loading..."}>
        <UrlPreviewClient />
      </Suspense>
    </>
  );
}
