import { Chat } from '@/components/chat/chat';
import { getSelectedModel } from '@/lib/ai/cookies';
import { generateUUID } from '@/lib/ai/id-generator';
import { DEFAULT_MODEL_NAME } from '@/lib/ai/models';

import { getUserProfileWithActiveSub } from '@llml/supabase/queries';

export const metadata = {
  title: 'llml.ai | Home',
};

export default async function MainPage() {
  const chatId = generateUUID();
  const selectedModelId = await getSelectedModel();
  const { userProfileWithActiveSub } = await getUserProfileWithActiveSub();
  const user_profile = userProfileWithActiveSub;

  return (
    <>
      <Chat
        key={chatId}
        chatId={chatId}
        user_id={user_profile?.id}
        userProfileWithActiveSub={userProfileWithActiveSub}
        selectedModelId={
          !selectedModelId ? DEFAULT_MODEL_NAME : selectedModelId
        }
      />
    </>
  );
}
