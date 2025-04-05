import { Artifact } from '@/components/artifact/artifact.class';
import { processArtifactSidebar } from '@/utils/artifact/sidebar.helpers';
import type {
  LinkPostSuccessResponse,
  MetaFiles,
  PageMetadata,
} from '@llml-browser/types';
import TurndownService from 'turndown';

export interface BrowserArtifactMetadata {
  pageMetadata?: PageMetadata;
  metaFiles?: MetaFiles;
}

export const browserArtifact = new Artifact<'browser', BrowserArtifactMetadata>(
  {
    kind: 'browser',
    description:
      'Useful for code generation; Code execution is only available for python code.',
    // initialize: async () => {},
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
        const linkSuccessPostResponse =
          streamPart.content as LinkPostSuccessResponse;

        const {
          cleanedHtml: cleanedHtmlFromResponse,
          metadata: metadataFromResponse,
          metaFiles,
          tree,
        } = linkSuccessPostResponse;

        const cleanedHtml = cleanedHtmlFromResponse || tree?.data?.cleanedHtml;
        const metadata = metadataFromResponse || tree?.data?.metadata;

        if (cleanedHtml) {
          setArtifact((draftArtifact) => ({
            ...draftArtifact,
            cleanedHtml,
            status: 'idle',
          }));
        }

        if (metadata) {
          setMetadata((draftMetadata) => ({
            ...draftMetadata,
            pageMetadata: metadata,
            metaFiles,
          }));
        }

        setArtifactSidebar?.((draftBrowserSidebar) => {
          // Ensure draftBrowserSidebar is always an array
          const currentSidebar = Array.isArray(draftBrowserSidebar)
            ? draftBrowserSidebar
            : [];

          // Extract the content ID from the stream part
          const contentId = streamPart.id;

          // Use the processArtifactSidebar helper to process the data
          // This will:
          // 1. Convert the response to ArtifactSidebarItem format
          // 2. Append contentId to each node in the tree
          // 3. Preserve the name property from LinksTree
          // 4. Add count to the root node
          // 5. Replace any existing tree with the same root URL or ID
          return processArtifactSidebar(
            contentId,
            linkSuccessPostResponse,
            currentSidebar,
          );
        });
      }
    },
    content: ({ content, status, metadata, cleanedHtml }) => {
      let markdown: string | null = null;
      let turndownService: TurndownService | null = null;

      if (cleanedHtml) {
        turndownService = new TurndownService({
          headingStyle: 'atx',
          codeBlockStyle: 'fenced',
          bulletListMarker: '-',
          emDelimiter: '_',
          strongDelimiter: '**',
          linkStyle: 'inlined',
          preformattedCode: true,
          fence: '```',
        });
        const turndownPluginGfm = require('turndown-plugin-gfm');
        turndownService.use(turndownPluginGfm.gfm);
        markdown = turndownService.turndown(cleanedHtml);
      }

      return (
        <div className="overflow-y-auto">
          <pre className="text-pretty">{markdown}</pre>

          {metadata?.pageMetadata && (
            <pre className="text-pretty">
              {JSON.stringify(metadata.pageMetadata, null, 2)}
            </pre>
          )}

          {metadata?.metaFiles && (
            <pre className="text-pretty">
              {JSON.stringify(metadata.metaFiles, null, 2)}
            </pre>
          )}
        </div>
      );
    },
  },
);
