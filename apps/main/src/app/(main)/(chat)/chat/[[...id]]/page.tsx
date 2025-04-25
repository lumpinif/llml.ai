import { Chat } from '@/components/chat/chat';
import { DataStreamHandler } from '@/components/chat/data-stream-handler';
import { WHY_LLML_MESSAGES } from '@/config/default-chat-messages';
import { DEMOCHATHISTORY } from '@/config/initial-chat-history';
import { FULL_MARKDOWN_SHOWCASE } from '@/config/markdown-test';

import { getSelectedModel } from '@/lib/ai/cookies';
import { DEFAULT_MODEL_NAME } from '@/lib/ai/models';
import { convertToUIMessages } from '@/utils/ai';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import {
  getChatWithMessagesByChatId,
  getUserLinksTrees,
  getUserProfileWithActiveSub,
} from '@llml/supabase/queries';
import { redirect } from 'next/navigation';

export default async function ChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ id?: string[] }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const chatId = id?.[0];
  const url = (await searchParams).url as string;
  const validatedUrl = validateAndTransformUrl(url);

  if (!chatId) {
    return redirect('/');
  }
  const demoChat = DEMOCHATHISTORY.find((chat) => chat.id === chatId);
  const selectedModelId = await getSelectedModel();

  const { userProfileWithActiveSub } = await getUserProfileWithActiveSub();
  const user_profile = userProfileWithActiveSub;
  const chatWithMessages = await getChatWithMessagesByChatId({
    id: chatId,
  });

  const { linksTrees: initialUserLinksTrees, chatIdUrlsMap } =
    await getUserLinksTrees({
      user_id: userProfileWithActiveSub?.id,
      chat_id: chatId,
    });

  if (demoChat) {
    return (
      <>
        <Chat
          isDemoMode={true}
          chatId={chatId}
          user_id={user_profile?.id}
          selectedModelId={DEFAULT_MODEL_NAME}
          userProfileWithActiveSub={userProfileWithActiveSub}
          initialMessages={
            demoChat?.title === 'Why llml.ai?'
              ? WHY_LLML_MESSAGES
              : FULL_MARKDOWN_SHOWCASE
          }
          isReadonly={user_profile?.id !== chatWithMessages?.user_id}
        />
        <DataStreamHandler
          chatId={chatId}
          user_id={user_profile?.id}
          chatIdUrlsMap={chatIdUrlsMap}
          initialLinksTrees={initialUserLinksTrees}
        />
      </>
    );
  }

  const initialMessages = convertToUIMessages(chatWithMessages?.messages);

  return (
    <>
      <Chat
        chatId={chatId}
        user_id={user_profile?.id}
        initialMessages={initialMessages}
        userProfileWithActiveSub={userProfileWithActiveSub}
        isReadonly={user_profile?.id !== chatWithMessages?.user_id}
        selectedModelId={
          !selectedModelId ? DEFAULT_MODEL_NAME : selectedModelId
        }
      />
      <DataStreamHandler
        chatId={chatId}
        user_id={user_profile?.id}
        chatIdUrlsMap={chatIdUrlsMap}
        urlRequest={validatedUrl.data}
        initialLinksTrees={initialUserLinksTrees}
      />
    </>
  );
}
