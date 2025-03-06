import { DEFAULT_MODEL_NAME } from '@/lib/ai/models';
import type { UserProfileWithActiveSub } from '@llml/supabase/types';
import { memo } from 'react';
import { Chat } from './chat';

export function PureHomeChat({
  chatId,
  userProfileWithActiveSub,
  selectedModelId,
}: {
  chatId: string;
  selectedModelId: string;
  userProfileWithActiveSub?: UserProfileWithActiveSub | null;
}) {
  return (
    <Chat
      chatId={chatId}
      user_id={userProfileWithActiveSub?.id}
      userProfileWithActiveSub={userProfileWithActiveSub}
      selectedModelId={!selectedModelId ? DEFAULT_MODEL_NAME : selectedModelId}
    />
  );
}

export const HomeChat = memo(PureHomeChat, (prevProps, nextProps) => {
  // We intentionally ignore chatId changes as they shouldn't affect the component's rendering
  // This prevents unnecessary rerenders when chatId changes on home page rerenders

  // We also ignore selectedModelId changes as the ModelSelector component handles model changes
  // optimistically without needing to rerender the entire Chat component
  
  // For userProfileWithActiveSub, we only care about the user ID for rendering purposes
  const prevUserId = prevProps.userProfileWithActiveSub?.id;
  const nextUserId = nextProps.userProfileWithActiveSub?.id;
  if (prevUserId !== nextUserId) return false;
  
  // If we reach here, we don't need to rerender
  return true;
});
