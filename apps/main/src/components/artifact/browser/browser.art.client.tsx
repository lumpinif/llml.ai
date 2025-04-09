import { getMarkdown } from '@/actions/browser';
import { Artifact } from '@/components/artifact/artifact.class';
import { isFileUrl } from '@/utils/urls/url-utils';
import type { MetaFiles, PageMetadata } from '@llml-browser/types';
import type { LinksTreeDB } from '@llml/supabase/types';
import { Markdown } from '@llml/ui/components/chat/markdown';
import { Loader2 } from 'lucide-react';

export interface BrowserArtifactMetadata {
  pageMetadata?: PageMetadata;
  metaFiles?: MetaFiles;
  isIframeAllowed?: boolean;
  rawHtml?: string;
  readabilityMarkdown?: string;
}

//TODO: ADD DATA PERSISTENCE FOR ARTIFACT
//TODO: ADD A NEW ROUTE FOR GETTING CLEANEDHtml from api

export const browserArtifact = new Artifact<
  'browser',
  BrowserArtifactMetadata,
  LinksTreeDB
>({
  kind: 'browser',
  description:
    'Useful for code generation; Code execution is only available for python code.',
  initialize: async ({
    documentId,
    setMetadata,
    targetUrl,
    /* check if there is rawHtml */
    rawHtml,
    setArtifact,
    markdown: artifactMarkdown,
  }) => {
    if (!targetUrl) return;

    try {
      const shouldIncludeRawHtml = !rawHtml ? 'true' : 'false';

      // Use our CORS proxy API endpoint instead of direct fetch
      const proxyRes = await fetch(
        `/api/proxy?url=${encodeURIComponent(targetUrl)}&includeHtml=${shouldIncludeRawHtml}`,
      );
      const data = await proxyRes.json();

      setMetadata((draftMetadata) => ({
        ...draftMetadata,
        isIframeAllowed: data.isIframeAllowed,
      }));

      // check if the targetUrl is valid
      const isNormalUrl = !isFileUrl(targetUrl);

      if (!isNormalUrl) {
        setArtifact((draftArtifact) => ({
          ...draftArtifact,
          rawHtml: rawHtml || data.html,
        }));

        return;
      }

      // TODO: ADD ERROR HANDLING AND OPTIMIZATION FOR CACHE

      const markdown = await getMarkdown({
        html: rawHtml || data.html,
        url: targetUrl,
      });

      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        markdown: artifactMarkdown || markdown,
      }));
    } catch (error) {
      // console.error('Error checking iframe permissions:', error);
      // Default to using srcDoc instead of src if we can't check permissions
      setMetadata((draftMetadata) => ({
        ...draftMetadata,
        isIframeAllowed: false,
      }));
    }
  },
  onStreamPart: ({
    streamPart,
    setArtifact,
    setMetadata,
    isVisible,
    showArtifact,
    setArtifactSidebar,
  }) => {
    if (streamPart.type === 'browser-delta') {
      const isStreaming = streamPart.content === 'streaming';

      if (isStreaming && !isVisible && showArtifact) {
        showArtifact();
      }

      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        status: isStreaming ? 'streaming' : 'idle',
      }));
    }

    // update browser sidebar
    if (streamPart.type === 'browser-sidebar') {
      //TODO: CONSIDER CONTINUE TO MERGE THE MARKDOWN OR CLEANEDHTML INTO SIDEBAR DATA FOR OPTIMISTICALLY UPDATES
      // const linkSuccessPostResponse =
      //   streamPart.response as LinkPostSuccessResponse;

      // const {
      //   cleanedHtml: cleanedHtmlFromResponse,
      //   metadata: metadataFromResponse,
      //   metaFiles,
      //   tree,
      // } = linkSuccessPostResponse;

      // // Extract content from the stream part
      // const contentId = streamPart.id;
      // const markdownContent = streamPart?.markdown;

      // const targetUrl = linkSuccessPostResponse.targetUrl;
      // const rawHtml = linkSuccessPostResponse.rawHtml;
      // const cleanedHtml = cleanedHtmlFromResponse || tree?.data?.cleanedHtml;
      // const metadata = metadataFromResponse || tree?.data?.metadata;

      // const markdown = markdownContent
      //   ? {
      //       contentId,
      //       url: targetUrl,
      //       content: markdownContent,
      //     }
      //   : undefined;

      // setArtifact((draftArtifact) => ({
      //   ...draftArtifact,
      //   targetUrl,
      //   rawHtml,
      //   cleanedHtml,
      //   status: 'idle',
      //   markdown: markdownContent,
      //   view: markdownContent ? 'markdown' : 'preview',
      // }));

      // if (metadata) {
      //   setMetadata((draftMetadata) => ({
      //     ...draftMetadata,
      //     pageMetadata: metadata,
      //     metaFiles,
      //   }));
      // }

      const linksTreeForDB = streamPart.links_trees;

      if (linksTreeForDB) {
        setArtifactSidebar?.((draftBrowserSidebar) => {
          // Ensure draftBrowserSidebar is always an array
          const currentSidebar = Array.isArray(draftBrowserSidebar)
            ? draftBrowserSidebar
            : [];

          // Check if we already have a tree with the same URL
          const existingTreeIndex = currentSidebar.findIndex(
            (item) => item.url === linksTreeForDB.url,
          );

          if (existingTreeIndex !== -1) {
            // Update existing tree
            const updatedSidebar = [...currentSidebar];
            updatedSidebar[existingTreeIndex] = linksTreeForDB;
            return updatedSidebar;
          } else {
            // Add new tree to the array
            return [...currentSidebar, linksTreeForDB];
          }
        });
      }
    }
  },
  content: ({
    status,
    metadata,
    cleanedHtml,
    targetUrl,
    markdown,
    rawHtml,
    view,
  }) => {
    if (status === 'streaming') {
      return (
        <div className="flex h-[90svh] w-full items-center justify-center">
          <Loader2 className="size-4 animate-spin rounded-full bg-foreground" />
        </div>
      );
    }

    // TODO: CONSIDER MOVE THIS INTO ARTIFACT AND SET IT EARLY
    const isIframeAllowed = metadata?.isIframeAllowed || false;

    return (
      <div className="overflow-y-auto">
        {view === 'preview' &&
          targetUrl &&
          (isIframeAllowed ? (
            <iframe
              className="h-[90svh] w-full"
              title="Browser"
              src={targetUrl}
              loading="lazy"
            />
          ) : cleanedHtml ? (
            <iframe
              className="h-[90svh] w-full"
              title="Browser"
              srcDoc={cleanedHtml}
              loading="lazy"
            />
          ) : (
            <div className="flex items-center justify-center py-20">
              Content is loading or not available right now
            </div>
          ))}

        {view === 'markdown' && markdown && (
          <div className="flex items-center justify-center py-20">
            <Markdown className="dark:prose-invert prose relative min-w-0 max-w-7xl whitespace-normal break-words bg-transparent p-0 text-foreground">
              {markdown}
            </Markdown>
          </div>
        )}

        {view === 'metadata' && metadata?.pageMetadata && (
          <pre className="text-pretty">
            {JSON.stringify(metadata.pageMetadata, null, 2)}
          </pre>
        )}

        {view === 'metadata' && metadata?.metaFiles && (
          <pre className="text-pretty">
            {JSON.stringify(metadata.metaFiles, null, 2)}
          </pre>
        )}

        {view === 'raw' && rawHtml && (
          <pre className="text-pretty">{rawHtml}</pre>
        )}
      </div>
    );
  },
});
