'use client';

import {
  initialArtifactData,
  useArtifactContent,
} from '@/hooks/use-artifact-content';
import { useArtifactSidebarContent } from '@/hooks/use-artifact-sidebar-content';
import { type ArtifactKind, artifactDefinitions } from '@/types/artifact/type';
// import { convertLinkNodeToSidebarItem } from '@/utils/convert-to-sidebar-tree';
import { useChat } from '@ai-sdk/react';
import type { Tree } from '@llml-browser/types';
import { useEffect, useRef } from 'react';
import { useArtifactVisibility } from '../artifact/artifact-state.context';

// Browser sidebar specific delta
type BrowserSidebarDelta = {
  type: 'browser-sidebar';
  id: string;
  url: string;
  content: Tree;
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

export function DataStreamHandler({ chatId }: { chatId: string }) {
  const { data: dataStream } = useChat({
    id: chatId,
    api: '/api/ai/chat',
  });
  const { setArtifactSidebar } = useArtifactSidebarContent();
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
        });
      }

      setArtifactSidebar((draftBrowserSidebar) => {
        // Ensure draftBrowserSidebar is always an array
        const currentSidebar = Array.isArray(draftBrowserSidebar)
          ? draftBrowserSidebar
          : [];

        if (delta.type === 'browser-sidebar') {
          // TODO: ADD TYPE CHECK FOR TREE
          if (delta.content.data) {
            return [...currentSidebar, delta.content.data];
            // const newItem = convertLinkNodeToSidebarItem({
            //   node: delta.content,
            //   contentId: delta.id,
            //   rootUrl: delta.url,
            // });
            // Check if an item with the same URL already exists
            // const existingItemIndex = currentSidebar.findIndex(
            //   (item) => item.url === newItem.url,
            // );
            // if (existingItemIndex !== -1) {
            //   // Replace the existing item
            //   const updatedSidebar = [...currentSidebar];
            //   updatedSidebar[existingItemIndex] = newItem;
            //   return updatedSidebar;
            // } else {
            //   // Add as a new item
            //   return [...currentSidebar, newItem];
            // }
          }
        }
        return currentSidebar;
      });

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
  }, [
    dataStream,
    isVisible,
    setArtifact,
    setArtifactSidebar,
    setMetadata,
    showArtifact,
    artifact.kind,
  ]);

  return null;
}
