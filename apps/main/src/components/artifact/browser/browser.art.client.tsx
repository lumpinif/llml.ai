import { Artifact } from '@/components/artifact/artifact.class';
import { mergeArtifactTree } from '@/utils/artifact/sidebar.helpers';
import type { LinksTree, Tree } from '@llml-browser/types';
import type { JSONValue } from 'ai';

export interface BrowserMetadata {
  metadata?: string | null | JSONValue;
}

export const browserArtifact = new Artifact<'browser', BrowserMetadata>({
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
      const content = JSON.parse(streamPart.content) as JSONValue;

      setArtifact((draftArtifact) => ({
        ...draftArtifact,
        content,
        status: 'streaming',
      }));

      if (!isVisible && showArtifact) {
        showArtifact();
      }

      // setMetadata((browserMetadata) => ({
      //   ...browserMetadata,
      //   metadata: JSON.parse(streamPart.content) as JSONValue,
      // }));
    }

    // update browser sidebar
    if (streamPart.type === 'browser-sidebar') {
      setArtifactSidebar?.((draftBrowserSidebar) => {
        // Ensure draftBrowserSidebar is always an array
        const currentSidebar = Array.isArray(draftBrowserSidebar)
          ? draftBrowserSidebar
          : [];

        if (streamPart.type === 'browser-sidebar') {
          // Process the sidebar data if it exists
          if (streamPart.content.data) {
            // Cast the content to Tree type to ensure type safety
            const tree = streamPart.content as Tree;

            // Extract the content ID and data from the stream part
            const contentId = streamPart.id;
            const linksTree = tree.data as LinksTree | null | undefined;
            const count = tree.count;

            // Use the mergeArtifactTree helper to process the data
            // This will:
            // 1. Convert LinksTree to ArtifactSidebarItem
            // 2. Append contentId to each node in the tree
            // 3. Add count to the first node
            // 4. Add name to each node based on its position in the tree
            // 5. Replace any existing tree with the same root URL or ID
            return mergeArtifactTree(
              contentId,
              linksTree,
              currentSidebar,
              count,
            );
          }
        }
        return currentSidebar;
      });
    }
  },
  content: ({ content, status, metadata }) => {
    return (
      <div className="overflow-y-auto">
        <div className="my-4 border-t font-bold">Status: {status}</div>
        <div className="my-4 font-bold">Content:</div>
        <pre className="max-w-xl text-pretty">
          {JSON.stringify(content, null, 2)}
        </pre>
        <div className="my-4 font-bold">Metadata:</div>
        {metadata?.metadata && (
          <pre className="max-w-xl text-pretty">
            {JSON.stringify(metadata.metadata, null, 2)}
          </pre>
        )}
      </div>
    );
  },
});
