import { DEFAULT_MODEL } from '@/lib/ai/models';
import type { Profiles } from '@llml/supabase/types';
import { memo } from 'react';
import { Chat } from './chat';

export function PureHomeChat({
  chatId,
  userProfile,
  selectedModelId,
  guest_id,
}: {
  chatId: string;
  selectedModelId: string;
  userProfile?: Profiles | null;
  guest_id?: string;
}) {
  return (
    <Chat
      chatId={chatId}
      user_id={userProfile?.id}
      guest_id={guest_id}
      userProfile={userProfile}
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

  if (prevUserId !== nextUserId) return false;
  if (prevGuestId !== nextGuestId) return false;

  // If we reach here, we don't need to rerender
  return true;
});
