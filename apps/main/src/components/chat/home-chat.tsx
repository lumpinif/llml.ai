'use client';

import { useArtifactContent } from '@/hooks/use-artifact-content';
import { DEFAULT_MODEL } from '@/lib/ai/models';
import type { Profiles } from '@llml/supabase/types';
import type { UIMessage } from 'ai';
import { memo, useEffect } from 'react';
import { Chat } from './chat';

export function PureHomeChat({
  chatId,
  guest_id,
  userProfile,
  selectedModelId,
  initialMessages,
}: {
  chatId: string;
  selectedModelId: string;
  userProfile?: Profiles | null;
  guest_id?: string;
  initialMessages?: UIMessage[];
}) {
  const { clearArtifact } = useArtifactContent();

  useEffect(() => {
    clearArtifact();
  }, [clearArtifact]);

  return (
    <Chat
      chatId={chatId}
      user_id={userProfile?.id}
      guest_id={guest_id}
      userProfile={userProfile}
      initialMessages={initialMessages}
      selectedModelId={!selectedModelId ? DEFAULT_MODEL : selectedModelId}
    />
  );
}

export const HomeChat = memo(PureHomeChat, (prevProps, nextProps) => {
  // We intentionally ignore chatId changes as they shouldn't affect the component's rendering
  // This prevents unnecessary rerenders when chatId changes on home page rerenders

  // We also ignore selectedModelId changes as the ModelSelector component handles model changes
  // optimistically without needing to rerender the entire Chat component

  // For userProfile, we only care about the user ID for rendering purposes
  const prevUserId = prevProps.userProfile?.id;
  const nextUserId = nextProps.userProfile?.id;

  const prevGuestId = prevProps.guest_id;
  const nextGuestId = nextProps.guest_id;

  const prevInitialMessages = prevProps.initialMessages;
  const nextInitialMessages = nextProps.initialMessages;

  if (prevUserId !== nextUserId) return false;
  if (prevGuestId !== nextGuestId) return false;
  if (prevInitialMessages !== nextInitialMessages) return false;

  // If we reach here, we don't need to rerender
  return true;
});
