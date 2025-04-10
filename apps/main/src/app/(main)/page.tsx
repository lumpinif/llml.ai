import { DataStreamHandler } from '@/components/chat/data-stream-handler';
import { HomeChat } from '@/components/chat/home-chat';
import { getSelectedModel } from '@/lib/ai/cookies';
import { generateUUID } from '@/lib/ai/id-generator';
import { getUserProfileWithActiveSub } from '@llml/supabase/queries';

export const metadata = {
  title: 'llml.ai | Home',
};

export default async function MainPage() {
  const chatId = generateUUID();
  const selectedModelId = await getSelectedModel();
  const { userProfileWithActiveSub } = await getUserProfileWithActiveSub();

  return (
    <>
      <HomeChat
        chatId={chatId}
        userProfileWithActiveSub={userProfileWithActiveSub}
        selectedModelId={selectedModelId}
      />
      <DataStreamHandler
        chatId={chatId}
        user_id={userProfileWithActiveSub?.id}
      />
    </>
  );
}
