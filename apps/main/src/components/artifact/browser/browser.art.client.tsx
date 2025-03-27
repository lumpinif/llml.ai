import { Artifact } from '@/components/artifact/artifact.class';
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
