import { Chat } from '@/components/chat/chat';
import { WHY_LLML_MESSAGES } from '@/config/default-chat-messages';

import { DEFAULT_MODEL } from '@/lib/ai/models';
import { getUserProfileCached } from '@llml/supabase/queries';

export default async function WhyLLMLPage() {
  const user_profile = await getUserProfileCached();

  return (
    <Chat
      chatId={'why-llml'}
      user_id={user_profile?.id}
      selectedModelId={DEFAULT_MODEL}
      initialMessages={WHY_LLML_MESSAGES}
    />
  );
}
