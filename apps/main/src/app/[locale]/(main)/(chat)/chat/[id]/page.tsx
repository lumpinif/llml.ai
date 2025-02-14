import { Chat } from '@/components/chat/chat';
import { whyLLMLMessages } from '@/config/default-chat-messages';
import { initialChatHistory } from '@/config/initial-chat-history';

import { getSelectedModel } from '@/lib/ai/cookies';
import { DEFAULT_MODEL_NAME } from '@/lib/ai/models';
import { convertToUIMessages } from '@/utils/ai';
import {
  getChatWithMessagesByChatId,
  getUserProfileCached,
} from '@llml/supabase/queries';

export default async function ChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user_profile = await getUserProfileCached();

  const { id: chatId } = await params;
  const isDefaultRoute = initialChatHistory.some((chat) => chat.id === chatId);

  if (isDefaultRoute) {
    return (
      <Chat
        chatId={chatId}
        user_id={user_profile?.id}
        selectedModelId={DEFAULT_MODEL_NAME}
        initialMessages={whyLLMLMessages}
      />
    );
  }

  const selectedModelId = await getSelectedModel();
  // const resolvedSearchParams = await searchParams;

  const chatWithMessages = await getChatWithMessagesByChatId({
    id: chatId,
  });

  const initialMessages = convertToUIMessages(chatWithMessages?.message);

  if (!selectedModelId) {
    return (
      <>
        <Chat
          chatId={chatId}
          user_id={user_profile?.id}
          selectedModelId={DEFAULT_MODEL_NAME}
          initialMessages={initialMessages}
          // isReadonly={session?.user?.id !== chat.userId}
        />
      </>
    );
  }

  return (
    <>
      <Chat
        chatId={chatId}
        user_id={user_profile?.id}
        selectedModelId={selectedModelId}
        initialMessages={initialMessages}
        // isReadonly={session?.user?.id !== chat.userId}
      />
    </>
  );
}
