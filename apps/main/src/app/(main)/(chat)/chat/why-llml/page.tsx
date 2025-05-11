import { Chat } from '@/components/chat/chat';
import { WHY_LLML_MESSAGES } from '@/config/default-chat-messages';

import { DEFAULT_MODEL } from '@/lib/ai/models';
import { getGuestId } from '@/utils/guest';
import { getUserProfileCached } from '@llml/supabase/queries';
import { redirect } from 'next/navigation';

export default async function WhyLLMLPage() {
  redirect('/');

  const user_profile = await getUserProfileCached();
  const guest_id = await getGuestId();

  return (
    <Chat
      chatId={'why-llml'}
      guest_id={guest_id}
      user_id={user_profile?.id}
      selectedModelId={DEFAULT_MODEL}
      initialMessages={WHY_LLML_MESSAGES}
    />
  );
}
