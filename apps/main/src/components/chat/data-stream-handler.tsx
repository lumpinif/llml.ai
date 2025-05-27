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
import { useReadUrl } from '@/hooks/use-read-url';
import { type ArtifactKind, artifactDefinitions } from '@/types/artifact/type';
import { useChat } from '@ai-sdk/react';
import type {
  LinksPostSuccessResponse,
  ReadSuccessResponse,
} from '@llml-browser/types';
import type { LinksTreesDB } from '@llml/supabase/types';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  isGuest?: boolean;
};

type ReadToolSuccessResponse = {
  type: 'read-tool-success-response';
  content: ReadSuccessResponse;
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
    | 'tool-name'
    | 'clear'
    | 'url'
    | 'error';
  content: string;
};

// Combined discriminated union type
export type DataStreamDelta =
  | BrowserSidebarDelta
  | ReadToolSuccessResponse
  | OtherDataStreamDelta;

export function DataStreamHandler({
  chatId,
  user_id,
  urlRequest,
  chatIdUrlsMap,
  initialLinksTrees,
}: {
  chatId: string;
  user_id?: string;
  urlRequest?: string;
  initialLinksTrees?: LinksTreesDB[];
  chatIdUrlsMap?: Map<string, string[]>;
}) {
  const router = useRouter();

  const { data: dataStream } = useChat({
    id: chatId,
    api: '/api/ai/chat',
  });

  const { data: linksTrees, updateSidebarWithLinksTree } = useLinksTrees({
    chat_id: chatId,
    user_id,
    initialData: initialLinksTrees,
  });
  const [requestUrl, setRequestUrl] = useState(urlRequest);
  const [_, setSelectedNode] = useBrowserSelectedNode();
  const [browserView, setBrowserView] = useBrowserView();
  const { isVisible, showArtifact } = useArtifactVisibility();
  const { artifact, setArtifact, setMetadata } = useArtifactContent();
  const { navigateToUrl } = useReadUrl({
    options: {
      url: artifact.targetUrl || '',
      metadata: true,
      markdown: true,
      cleanedHtml: true,
      robots: false,
    },
  });

  const lastProcessedIndex = useRef(-1);

  const currentChatUrlsSet = useMemo(() => {
    if (!chatIdUrlsMap || !chatId) return new Set<string>();
    return new Set(chatIdUrlsMap.get(chatId) || []);
  }, [chatIdUrlsMap, chatId]);

  const getLinksTreesForCurrentChat = useCallback(() => {
    if (!linksTrees) return [];
    return linksTrees.filter((tree) => currentChatUrlsSet.has(tree.url));
  }, [linksTrees, currentChatUrlsSet]);

  // handling path-redirect from middleware
  useEffect(() => {
    if (requestUrl) {
      // remove browser-target-url from cookies
      document.cookie =
        'browser-target-url=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';

      navigateToUrl({
        newUrl: requestUrl,
        chat_id: chatId,
        getLinksTreesForCurrentChat,
        updateSidebarWithLinksTree,
        user_id,
      });

      setBrowserView('markdown');

      setArtifact((draft) => ({
        ...draft,
        targetUrl: requestUrl,
      }));

      setRequestUrl(undefined);
      showArtifact();
    }
  }, [
    chatId,
    user_id,
    requestUrl,
    setArtifact,
    showArtifact,
    navigateToUrl,
    updateSidebarWithLinksTree,
    getLinksTreesForCurrentChat,
  ]);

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
          browserView,
          setArtifact,
          setMetadata,
          showArtifact,
          setBrowserView,
          setSelectedNode,
          streamPart: delta,
          updateSidebarWithLinksTree,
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
