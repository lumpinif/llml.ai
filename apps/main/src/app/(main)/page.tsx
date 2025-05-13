import { DataStreamHandler } from '@/components/chat/data-stream-handler';
import { HomeChat } from '@/components/chat/home-chat';
import { getSelectedModel } from '@/lib/ai/cookies';
import { generateUUID } from '@/lib/ai/id-generator';
import { getGuestId } from '@/utils/guest';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import {
  getUserLinksTrees,
  getUserProfileCached,
} from '@llml/supabase/queries';

export const metadata = {
  title: 'llml.ai | Read any website with AI',
};

export default async function MainPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const chatId = generateUUID();
  const url = (await searchParams).url as string;
  const validatedUrl = validateAndTransformUrl(url);

  const selectedModelId = await getSelectedModel();
  const userProfile = await getUserProfileCached();
  const guest_id = await getGuestId();

  const { linksTrees: initialUserLinksTrees, chatIdUrlsMap } =
    await getUserLinksTrees({
      user_id: userProfile?.id,
      chat_id: chatId,
    });

  return (
    <>
      <HomeChat
        chatId={chatId}
        guest_id={guest_id}
        userProfile={userProfile}
        selectedModelId={selectedModelId}
      />
      <DataStreamHandler
        chatId={chatId}
        user_id={userProfile?.id}
        chatIdUrlsMap={chatIdUrlsMap}
        urlRequest={validatedUrl.data}
        initialLinksTrees={initialUserLinksTrees}
      />
    </>
  );
}
