import { Chat } from '@/components/chat/chat';
import { IntroHero } from '@/components/hero/intro-hero';
import { getSelectedModel } from '@/lib/ai/cookies';
import { generateUUID } from '@/lib/ai/id-generator';

import { getUserProfileCached } from '@llml/supabase/queries';

export const metadata = {
  title: 'llml.ai main page',
};

export default async function MainPage() {
  const chatId = generateUUID();
  const user_profile = await getUserProfileCached();
  const selectedModelId = await getSelectedModel();

  return (
    <>
      <IntroHero>
        <Chat
          key={chatId}
          chatId={chatId}
          isOnlyInput={true}
          user_id={user_profile?.id}
          selectedModelId={selectedModelId}
          // initialMessages={temporaryMessages}
        />
      </IntroHero>
    </>
  );
}
