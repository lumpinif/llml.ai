import { turnIntoMarkdown } from '@/actions/browser';
import { Artifact } from '@/components/artifact/artifact.class';
import {
  UsageLimitError,
  isRateLimitError,
  isUsageLimitError,
} from '@/lib/errors';
import { isFileUrl } from '@/utils/urls/url-utils';
import { withTimeout } from '@/utils/with-timeout';
import type {
  LinksTree,
  MetaFiles,
  PageMetadata,
  ReadSuccessResponse,
} from '@llml-browser/types';
import { RateLimitError } from '@llml/kv/types';
import type { LinksTreesDB } from '@llml/supabase/types';
import { Loader } from '@llml/ui/components/chat/loader';
import { LLMLLogo } from '@llml/ui/components/llml-logo';
import { Button, buttonVariants } from '@llml/ui/components/ui/button';
import { cn } from '@llml/ui/lib/utils';
import { AlertCircle, ExternalLink, TableOfContents, User } from 'lucide-react';
import { ArtifactMarkdown } from '../artifact-markdown';

export interface BrowserArtifactMetadata {
  pageMetadata?: PageMetadata;
  metaFiles?: MetaFiles;
  rawHtml?: string;
  isIframeAllowed?: boolean;
  metrics?: {
    duration: number;
    markdownService?: number;
  };
  toast?: string;
  isRateLimitError?: boolean;
}

export const browserArtifact = new Artifact<
  'browser',
  BrowserArtifactMetadata,
  LinksTreesDB
>({
  kind: 'browser',
  description: 'llml.ai Virtual Browser',
  initialize: async ({
    isBusy,
    rawHtml,
    readError,
    targetUrl,
    setMetadata,
    setArtifact,
    browserView,
    readResponse,
    setBrowserView,
    setSelectedNode,
  }) => {
    if (!targetUrl) {
      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        status: 'idle',
      }));

      return;
    }

    try {
      await withTimeout(
        (async () => {
          // check if the targetUrl is valid
          const fileUrl = isFileUrl(targetUrl);

          const startRequestTime = performance.now();

          setSelectedNode(targetUrl);

          // if (isBusy) {
          //   setArtifact((draftArtifact) => ({
          //     ...draftArtifact,
          //     status: 'streaming',
          //   }));
          // }

          const durationFromReadResponse =
            typeof readResponse === 'object' &&
            readResponse.success &&
            readResponse?.metrics?.duration
              ? readResponse?.metrics?.duration
              : 0;

          const duration =
            durationFromReadResponse + (performance.now() - startRequestTime);

          if (
            readError ||
            (typeof readResponse === 'object' && !readResponse.success)
          ) {
            // Improved detection of rate limit errors
            const rateLimitError =
              readError instanceof RateLimitError ||
              isRateLimitError(readError);
            const usageLimitError =
              readError instanceof UsageLimitError ||
              isUsageLimitError(readError);

            // Extract specific error message if available
            const errorMessage =
              readError instanceof Error
                ? rateLimitError || usageLimitError
                  ? readError.message
                  : `This URL may not be accessible`
                : `Failed to fetch: ${targetUrl}`;

            setBrowserView('preview');

            setArtifact((draftArtifact) => ({
              ...draftArtifact,
              status: 'idle',
              error: errorMessage,
              cleanedHtml: undefined,
              markdown: undefined,
              rawHtml: undefined,
            }));

            setSelectedNode(null);

            // Use the specific error message in the toast
            setMetadata((draftMetadata) => ({
              ...draftMetadata,
              isRateLimitError: rateLimitError,
              toast: rateLimitError
                ? 'Rate limit exceeded, please try again later'
                : `This URL may not be accessible`,
            }));

            return;
          }

          if (typeof readResponse === 'string') {
            setArtifact((draftArtifact) => ({
              ...draftArtifact,
              markdown: readResponse,
              status: 'idle',
              error: undefined,
            }));
            return;
          }

          if (typeof readResponse === 'object' && readResponse?.success) {
            let markdown: string | undefined;
            let markdownServiceDuration: number | undefined;

            const useReaderMarkdown = true;

            if (
              (browserView === 'markdown' ||
                !readResponse?.metadata?.isIframeAllowed) &&
              readResponse?.cleanedHtml
            ) {
              const markdownServiceStart = performance.now();

              if (readResponse?.markdown && useReaderMarkdown) {
                markdown = readResponse?.markdown;
              } else {
                markdown = await turnIntoMarkdown({
                  article: readResponse?.cleanedHtml,
                });
              }

              markdownServiceDuration =
                performance.now() - markdownServiceStart;
            }

            if (browserView === 'markdown' && !markdown) {
              setBrowserView('preview');

              setArtifact((draftArtifact) => ({
                ...draftArtifact,
                rawHtml: undefined,
                markdown: undefined,
                error: `${targetUrl} does not have markdown`,
                status: 'idle',
              }));

              setMetadata((draftMetadata) => ({
                ...draftMetadata,
                toast: `${targetUrl} does not have markdown`,
              }));
            }

            setBrowserView(
              browserView && browserView !== 'raw' ? browserView : 'preview',
            );

            setArtifact((draftArtifact) => ({
              ...draftArtifact,
              title: readResponse.title,
              description: readResponse.description,
              cleanedHtml: readResponse?.cleanedHtml,
              markdown: markdown,
              rawHtml: readResponse?.rawHtml,
              error: undefined,
            }));

            setMetadata((draftMetadata) => ({
              ...draftMetadata,
              pageMetadata: readResponse?.metadata,
              isIframeAllowed: readResponse?.metadata?.isIframeAllowed || false,
              metrics: {
                duration: duration,
                markdownService: markdownServiceDuration,
              },
            }));

            if (fileUrl) {
              setBrowserView('raw');

              setArtifact((draftArtifact) => ({
                ...draftArtifact,
                markdown: undefined,
                cleanedHtml: undefined,
                rawHtml: rawHtml || readResponse?.rawHtml,
                status: 'idle',
              }));

              return;
            } else if (!readResponse?.metadata?.isIframeAllowed) {
              setArtifact((draftArtifact) => ({
                ...draftArtifact,
                rawHtml: undefined,
                error: `The URL does not allow iframe preview Please check extracted markdown content instead`,
                status: 'idle',
              }));

              setMetadata((draftMetadata) => ({
                ...draftMetadata,
                toast: `The URL does not allow iframe`,
              }));

              return;
            }

            setArtifact((draftArtifact) => ({
              ...draftArtifact,
              status: 'idle',
              rawHtml: undefined,
              error: undefined,
            }));
          }
        })(),
        15000, // 15 seconds, adjust as needed
        'Initialization timed out',
      );
    } catch (error) {
      setSelectedNode(null);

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
        error: error instanceof Error ? error.message : String(error),
      }));
    }
  },
  onStreamPart: ({
    isVisible,
    streamPart,
    setArtifact,
    setMetadata,
    browserView,
    showArtifact,
    setBrowserView,
    setSelectedNode,
    updateSidebarWithLinksTree,
  }) => {
    if (streamPart.type === 'browser-delta') {
      const isStreaming = streamPart.content === 'streaming';

      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        status: isStreaming ? 'streaming' : 'idle',
      }));

      if (isStreaming && !isVisible && showArtifact) {
        showArtifact();
      }
    }

    if (setBrowserView && browserView) {
      // TODO ??: IS THIS STILL NOT FIXING THE VIEW FALLS BACK TO PREVIEW ACROSS CHAT RELOADING
      setBrowserView(browserView);
    }

    // update the browser content right away
    if (streamPart.type === 'read-tool-success-response') {
      const { targetUrl, markdown, rawHtml, cleanedHtml, metadata } =
        streamPart.content as ReadSuccessResponse;

      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        rawHtml,
        markdown,
        targetUrl,
        cleanedHtml,
        isIframeAllowed: metadata?.isIframeAllowed,
        status: 'idle',
      }));
    }

    // update browser sidebar
    if (streamPart.type === 'browser-sidebar') {
      const targetUrl = streamPart.url;

      const newLinksTrees = streamPart.links_trees;
      const children =
        (newLinksTrees?.children as unknown as LinksTree[]) ?? [];

      // find the tree node of the url
      const urlNode = children.find((node) => node.url === targetUrl);
      const metadata = urlNode?.metadata as PageMetadata;
      const isIframeAllowed = metadata?.isIframeAllowed;

      if (newLinksTrees) {
        setMetadata((draftMetadata) => ({
          ...draftMetadata,
          toast: undefined,
          isIframeAllowed,
        }));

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
    error,
    isLoading,
    isValidating,
    userId,
    status,
    rawHtml,
    metadata,
    markdown,
    targetUrl,
    cleanedHtml,
    browserView,
    setBrowserView,
    openPreference,
  }) => {
    const isIframeAllowed =
      metadata?.isIframeAllowed ||
      metadata?.pageMetadata?.isIframeAllowed ||
      true;

    if (status === 'streaming' || isLoading) {
      return (
        <div
          key={'wave'}
          className=" flex size-full flex-col items-center justify-center gap-2 p-4"
        >
          <Loader
            waveSize={'2xl'}
            variant={'wave'}
            itemCN="dark:bg-muted-foreground"
          />
        </div>
      );
    }

    if (error && browserView === 'preview') {
      return (
        <div className="flex size-full flex-col items-center justify-center gap-y-6 p-4 pb-24">
          <div className="flex flex-col items-center gap-4">
            <AlertCircle className="size-6 text-yellow-500" />
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'flex items-center gap-2',
                buttonVariants({
                  variant: 'link',
                  className: 'text-muted-foreground hover:text-primary',
                }),
              )}
            >
              {targetUrl}
            </a>
            {error && (
              <div className="flex flex-col gap-1">
                {error.split(' ').length > 10 ? (
                  <>
                    <span className="text-pretty text-center text-primary text-xl">
                      {error
                        .split(' ')
                        .slice(0, Math.ceil(error.split(' ').length / 2))
                        .join(' ')}
                    </span>
                    <span className="text-pretty text-center text-primary text-xl">
                      {error
                        .split(' ')
                        .slice(Math.ceil(error.split(' ').length / 2))
                        .join(' ')}
                    </span>
                  </>
                ) : (
                  <span className="text-pretty text-center text-primary text-xl">
                    {error}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-x-2">
            {!userId && (
              <Button
                type="button"
                variant="outline"
                className={cn(
                  'flex items-center gap-2',
                  buttonVariants({
                    variant: 'link',
                    className: 'text-muted-foreground hover:text-primary',
                  }),
                )}
                onClick={openPreference}
              >
                <span>Login</span>
                <User className="size-4" />
              </Button>
            )}
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'flex items-center gap-2',
                buttonVariants({
                  variant: 'link',
                  className: 'text-muted-foreground hover:text-primary',
                }),
              )}
            >
              <span>Go to Source</span>
              <ExternalLink className="size-4" />
            </a>
            {markdown && (
              <>
                <span>or</span>
                <button
                  type="button"
                  className={cn(
                    'flex items-center gap-2',
                    buttonVariants({
                      variant: 'link',
                      className: 'animate-pulse',
                    }),
                  )}
                  onClick={() => setBrowserView('markdown')}
                >
                  <TableOfContents className="size-4" />
                  Check Markdown
                </button>
              </>
            )}
          </div>
        </div>
      );
    }

    if (!targetUrl) {
      return (
        <div className="relative flex size-full select-none items-center justify-center text-muted-foreground">
          <div className="flex flex-col items-center justify-center gap-2">
            <LLMLLogo
              className="mb-16 size-12 text-muted-foreground md:size-16 lg:size-20"
              fill="hsl(var(--muted-foreground))"
            />
          </div>
        </div>
      );
    }

    return (
      <div className="relative size-full overflow-y-auto">
        {browserView === 'preview' &&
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
              Content is not available right now
            </div>
          ))}
        {browserView === 'markdown' && markdown && (
          <div className="relative flex flex-col items-center justify-center px-4 py-20">
            <ArtifactMarkdown className="dark:prose-invert prose relative min-w-0 max-w-5xl whitespace-normal break-words bg-transparent p-0 text-foreground">
              {markdown}
            </ArtifactMarkdown>
          </div>
        )}
        {/* {view === 'metadata' && metadata?.pageMetadata && (
          <pre className="text-pretty">
            {JSON.stringify(metadata.pageMetadata, null, 2)}
          </pre>
        )}
        */}
        {/* {view === 'metadata' && metadata?.metaFiles && (
          <pre className="text-pretty">
            {JSON.stringify(metadata.metaFiles, null, 2)}
          </pre>
        )} */}
        {browserView === 'raw' && rawHtml && (
          <div className="mx-auto flex max-w-5xl items-center justify-center whitespace-normal px-4 py-10">
            <pre className="text-pretty">{rawHtml}</pre>
          </div>
        )}
      </div>
    );
  },
});
