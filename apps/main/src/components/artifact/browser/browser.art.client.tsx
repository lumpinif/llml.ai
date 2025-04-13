import { getMarkdown } from '@/actions/browser';
import { Artifact } from '@/components/artifact/artifact.class';
import { isFileUrl } from '@/utils/urls/url-utils';
import type { MetaFiles, PageMetadata } from '@llml-browser/types';
import type { LinksTreesDB } from '@llml/supabase/types';
import { Loader } from '@llml/ui/components/chat/loader';
import { Markdown } from '@llml/ui/components/chat/markdown';

export interface BrowserArtifactMetadata {
  pageMetadata?: PageMetadata;
  metaFiles?: MetaFiles;
  isIframeAllowed?: boolean;
  rawHtml?: string;
  readabilityMarkdown?: string;
}

//TODO: CONSIDER ADDING A NEW ROUTE FOR GETTING CLEANEDHtml from api

export const browserArtifact = new Artifact<
  'browser',
  BrowserArtifactMetadata,
  LinksTreesDB
>({
  kind: 'browser',
  description:
    'Useful for code generation; Code execution is only available for python code.',
  initialize: async ({
    setMetadata,
    targetUrl,
    rawHtml,
    setArtifact,
    view,
  }) => {
    if (!targetUrl) {
      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        view: undefined,
        status: 'idle',
      }));
      return;
    }

    try {
      // check if the targetUrl is valid
      const isNormalUrl = !isFileUrl(targetUrl);
      const shouldIncludeRawHtml = !rawHtml ? 'true' : 'false';

      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        status: 'streaming',
        view: view && view !== 'raw' ? view : !isNormalUrl ? 'raw' : 'preview',
      }));

      // Use our CORS proxy API endpoint instead of direct fetch
      const proxyRes = await fetch(
        `/api/proxy?url=${encodeURIComponent(targetUrl)}&includeHtml=${shouldIncludeRawHtml}`,
      );
      const data = await proxyRes.json();

      setMetadata((draftMetadata) => ({
        ...draftMetadata,
        isIframeAllowed: data.isIframeAllowed,
      }));

      if (!isNormalUrl) {
        setArtifact((draftArtifact) => ({
          ...draftArtifact,
          view: 'raw',
          markdown: undefined,
          rawHtml: rawHtml || data.html,
          status: 'idle',
        }));

        return;
      }

      // TODO: ADD ERROR HANDLING AND OPTIMIZATION FOR CACHE

      const markdown = await getMarkdown({
        html: data.html,
        url: targetUrl,
      });

      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        markdown: markdown,
        view: view && view !== 'raw' ? view : 'preview',
        rawHtml: undefined,
        status: 'idle',
      }));
    } catch (error) {
      // console.error('Error checking iframe permissions:', error);
      // Default to using srcDoc instead of src if we can't check permissions
      setMetadata((draftMetadata) => ({
        ...draftMetadata,
        isIframeAllowed: false,
      }));

      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        markdown: undefined,
        rawHtml: undefined,
        cleanedHtml: undefined,
        status: 'idle',
        view: undefined,
      }));
    }
  },
  onStreamPart: ({
    streamPart,
    setArtifact,
    setMetadata,
    isVisible,
    showArtifact,
    updateSidebarWithLinksTree,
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

    //TODO: CONSIDER CONTINUE TO MERGE THE MARKDOWN OR CLEANEDHTML INTO SIDEBAR DATA FOR OPTIMISTICALLY UPDATES

    // update browser sidebar
    if (streamPart.type === 'browser-sidebar') {
      // const user_id = streamPart.user_id;
      // const chat_id = streamPart.chat_id;
      const newLinksTrees = streamPart.links_trees;

      if (newLinksTrees) {
        // Use the direct updateSidebarWithLinksTree function if available
        if (updateSidebarWithLinksTree) {
          updateSidebarWithLinksTree({
            linksTree: newLinksTrees,
          });
        }
      }
    }
  },
  content: ({
    view,
    status,
    rawHtml,
    metadata,
    markdown,
    targetUrl,
    cleanedHtml,
  }) => {
    if (status === 'streaming') {
      return (
        <div
          key={'wave'}
          className=" flex size-full flex-col items-center justify-center gap-2 p-4"
        >
          <Loader
            size={'lg'}
            variant={'wave'}
            itemCN="dark:bg-muted-foreground"
          />
        </div>
      );
    }

    // TODO: CONSIDER MOVE THIS INTO ARTIFACT AND SET IT EARLY
    const isIframeAllowed = metadata?.isIframeAllowed || false;

    return (
      <div className="relative size-full overflow-y-auto">
        {view === 'preview' &&
          targetUrl &&
          (isIframeAllowed ? (
            <iframe
              className="size-full"
              title="Browser"
              src={targetUrl}
              loading="lazy"
            />
          ) : cleanedHtml ? (
            <iframe
              className="size-full"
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
          <div className="relative flex flex-col items-center justify-center py-20">
            <Markdown className="dark:prose-invert prose relative min-w-0 max-w-7xl whitespace-normal break-words bg-transparent p-0 text-foreground">
              {markdown}
            </Markdown>
          </div>
        )}

        {/* {view === 'metadata' && metadata?.pageMetadata && (
          <pre className="text-pretty">
            {JSON.stringify(metadata.pageMetadata, null, 2)}
          </pre>
        )}

        {view === 'metadata' && metadata?.metaFiles && (
          <pre className="text-pretty">
            {JSON.stringify(metadata.metaFiles, null, 2)}
          </pre>
        )} */}

        {view === 'raw' && rawHtml && (
          <div className="mx-auto flex max-w-7xl items-center justify-center whitespace-normal py-10">
            <pre className="text-pretty">{rawHtml}</pre>
          </div>
        )}
      </div>
    );
  },
});
