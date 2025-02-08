import { Chat } from '@/components/chat/chat';
import { temporaryMessages } from '@/components/chat/temporary-chat';
import { getSelectedModel } from '@/lib/ai/cookies';
import { generateUUID } from '@/lib/ai/id-generator';

import { getI18n } from '@/locales/server';
import { getUserProfileCached } from '@llml/supabase/queries';

export const metadata = {
  title: 'llml.ai main page',
};

export default async function MainPage() {
  const chatId = generateUUID();
  const user_profile = await getUserProfileCached();
  const t = await getI18n();
  const selectedModelId = await getSelectedModel();

  return (
    // <div className="flex h-full flex-col items-center justify-center">
    //   <div className="flex flex-col items-center justify-center gap-4">
    //     <p>{t('welcome', { name: user_profile?.email })}</p>
    //     {user_profile && <LogOut />}
    //   </div>
    // </div>
    <>
      <Chat
        key={chatId}
        chatId={chatId}
        user_id={user_profile?.id}
        selectedModelId={selectedModelId}
        // initialMessages={temporaryMessages}
      />
    </>
  );
}
