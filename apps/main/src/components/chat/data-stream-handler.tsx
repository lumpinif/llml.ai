'use client';

import {
  initialArtifactData,
  useArtifactContent,
} from '@/hooks/use-artifact-content';
import { type ArtifactKind, artifactDefinitions } from '@/types/artifact/type';
import { useChat } from '@ai-sdk/react';
import { useEffect, useRef } from 'react';
import { useArtifactVisibility } from '../artifact/artifact-state.context';

export type DataStreamDelta = {
  type:
    | 'browser-delta'
    | 'text-delta'
    | 'code-delta'
    | 'sheet-delta'
    | 'image-delta'
    | 'title'
    | 'id'
    | 'finish'
    | 'kind'
    | 'clear'
    | 'url'
    | 'error';
  content: string;
};

export function DataStreamHandler({ chatId }: { chatId: string }) {
  const { data: dataStream } = useChat({
    id: chatId,
    api: '/api/ai/chat',
  });
  const { artifact, setArtifact, setMetadata } = useArtifactContent();
  const { isVisible, showArtifact } = useArtifactVisibility();
  const lastProcessedIndex = useRef(-1);

  useEffect(() => {
    if (!dataStream?.length) return;

    const newDeltas = dataStream.slice(lastProcessedIndex.current + 1);
    lastProcessedIndex.current = dataStream.length - 1;

    for (const delta of newDeltas as DataStreamDelta[]) {
      const artifactDefinition = artifactDefinitions.find(
        (artifactDefinition) => artifactDefinition.kind === artifact.kind,
      );

      if (artifactDefinition?.onStreamPart) {
        artifactDefinition.onStreamPart({
          isVisible,
          setArtifact,
          setMetadata,
          showArtifact,
          streamPart: delta,
        });
      }

      setArtifact((draftArtifact) => {
        if (!draftArtifact) {
          return { ...initialArtifactData, status: 'streaming' };
        }

        switch (delta.type) {
          case 'id':
            return {
              ...draftArtifact,
              contentId: delta.content as string,
              status: 'streaming',
            };

          case 'title':
            return {
              ...draftArtifact,
              title: delta.content as string,
              status: 'streaming',
            };

          case 'kind':
            return {
              ...draftArtifact,
              kind: delta.content as ArtifactKind,
              status: 'streaming',
            };

          case 'clear':
            return {
              ...draftArtifact,
              content: '',
              status: 'streaming',
            };

          case 'finish':
            return {
              ...draftArtifact,
              status: 'idle',
            };

          default:
            return draftArtifact;
        }
      });
    }
  }, [dataStream]);

  return null;
}
