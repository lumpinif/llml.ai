import { Chat } from '@/components/chat/chat';
import { WHY_LLML_MESSAGES } from '@/config/default-chat-messages';
import { initialChatHistory } from '@/config/initial-chat-history';
import { FULL_MARKDOWN_SHOWCASE } from '@/config/markdown-test';

import { getSelectedModel } from '@/lib/ai/cookies';
import { DEFAULT_MODEL_NAME } from '@/lib/ai/models';
import { convertToUIMessages } from '@/utils/ai';
import {
  getChatWithMessagesByChatId,
  getUserProfileCached,
} from '@llml/supabase/queries';
import { redirect } from 'next/navigation';

export default async function ChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ id?: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id: chatId } = await params;
  if (!chatId) {
    return redirect('/');
  }

  const user_profile = await getUserProfileCached();

  const defaultChat = initialChatHistory.find((chat) => chat.id === chatId);

  if (defaultChat) {
    return (
      <Chat
        chatId={chatId}
        user_id={user_profile?.id}
        selectedModelId={DEFAULT_MODEL_NAME}
        initialMessages={
          defaultChat?.title === 'Why llml.ai?'
            ? WHY_LLML_MESSAGES
            : FULL_MARKDOWN_SHOWCASE
        }
      />
    );
  }

  const selectedModelId = await getSelectedModel();
  // const resolvedSearchParams = await searchParams;

  const chatWithMessages = await getChatWithMessagesByChatId({
    id: chatId,
  });

  if (!chatWithMessages) {
    return redirect('/');
  }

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
      {/* <pre className="w-1/2 overflow-auto text-wrap">
        {JSON.stringify(chatWithMessages, null, 2)}
      </pre> */}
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
