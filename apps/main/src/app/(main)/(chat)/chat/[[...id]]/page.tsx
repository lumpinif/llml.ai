import { Chat } from '@/components/chat/chat';
import { DataStreamHandler } from '@/components/chat/data-stream-handler';

import { getSelectedModel } from '@/lib/ai/cookies';
import { DEFAULT_MODEL } from '@/lib/ai/models';
import { convertToUIMessages } from '@/utils/ai';
import { getGuestId } from '@/utils/guest';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import {
  getChatWithMessagesByChatId,
  getUserLinksTrees,
  getUserProfileCached,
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
  const guest_id = await getGuestId();
  const chatId = id?.[0];
  const url = (await searchParams).url as string;
  const validatedUrl = validateAndTransformUrl(url);

  if (!chatId) {
    return redirect('/');
  }

  const selectedModelId = await getSelectedModel();

  const userProfile = await getUserProfileCached();
  const user_profile = userProfile;
  const chatWithMessages = await getChatWithMessagesByChatId({
    id: chatId,
  });

  const { linksTrees: initialUserLinksTrees, chatIdUrlsMap } =
    await getUserLinksTrees({
      user_id: userProfile?.id,
      chat_id: chatId,
    });

  const initialMessages = convertToUIMessages(chatWithMessages?.messages);

  return (
    <>
      <Chat
        chatId={chatId}
        guest_id={guest_id}
        userProfile={userProfile}
        user_id={user_profile?.id}
        initialMessages={initialMessages}
        isReadonly={user_profile?.id !== chatWithMessages?.user_id}
        selectedModelId={!selectedModelId ? DEFAULT_MODEL : selectedModelId}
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
