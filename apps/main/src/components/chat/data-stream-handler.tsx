'use client';

import {
  initialArtifactData,
  useArtifactContent,
} from '@/hooks/use-artifact-content';

import {
  useBrowserSelectedNode,
  useBrowserView,
} from '@/hooks/use-browser-sidebar';
import { useLinksTrees } from '@/hooks/use-links-trees';
import { type ArtifactKind, artifactDefinitions } from '@/types/artifact/type';
import { useChat } from '@ai-sdk/react';
import type { LinksPostSuccessResponse } from '@llml-browser/types';
import type { LinksTreesDB } from '@llml/supabase/types';
import { useEffect, useRef } from 'react';
import { useArtifactVisibility } from '../artifact/artifact-state.context';

// Browser sidebar specific delta
type BrowserSidebarDelta = {
  type: 'browser-sidebar';
  id: string;
  url: string;
  user_id: string;
  chat_id: string;
  links_trees: LinksTreesDB;
  response: LinksPostSuccessResponse;
  markdown?: string;
  is_guest?: boolean;
};

// All other delta types
type OtherDataStreamDelta = {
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

// Combined discriminated union type
export type DataStreamDelta = BrowserSidebarDelta | OtherDataStreamDelta;

export function DataStreamHandler({
  chatId,
  user_id,
  initialLinksTrees,
}: { chatId: string; user_id?: string; initialLinksTrees?: LinksTreesDB[] }) {
  const { data: dataStream } = useChat({
    id: chatId,
    api: '/api/ai/chat',
  });

  const { updateSidebarWithLinksTree } = useLinksTrees({
    chat_id: chatId,
    user_id,
    initialData: initialLinksTrees,
  });

  const [_, setSelectedNode] = useBrowserSelectedNode();
  const [browserView, setBrowserView] = useBrowserView();
  const { isVisible, showArtifact } = useArtifactVisibility();
  const { artifact, setArtifact, setMetadata } = useArtifactContent();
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
          updateSidebarWithLinksTree,
          setSelectedNode,
          browserView,
          setBrowserView,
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

          case 'url':
            return {
              ...draftArtifact,
              targetUrl: delta.content as string,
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
  }, [
    dataStream,
    isVisible,
    setArtifact,
    setMetadata,
    showArtifact,
    artifact.kind,
    updateSidebarWithLinksTree,
    setSelectedNode,
    browserView,
    setBrowserView,
  ]);

  return null;
}
