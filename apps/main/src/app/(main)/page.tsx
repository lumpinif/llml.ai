import { DataStreamHandler } from '@/components/chat/data-stream-handler';
import { HomeChat } from '@/components/chat/home-chat';
import { getSelectedModel } from '@/lib/ai/cookies';
import { generateUUID } from '@/lib/ai/id-generator';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import {
  getUserLinksTrees,
  getUserProfileWithActiveSub,
} from '@llml/supabase/queries';

export const metadata = {
  title: 'llml.ai | Home',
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
  const { userProfileWithActiveSub } = await getUserProfileWithActiveSub();

  const { linksTrees: initialUserLinksTrees, chatIdUrlsMap } =
    await getUserLinksTrees({
      user_id: userProfileWithActiveSub?.id,
      chat_id: chatId,
    });

  return (
    <>
      <HomeChat
        chatId={chatId}
        selectedModelId={selectedModelId}
        userProfileWithActiveSub={userProfileWithActiveSub}
      />
      <DataStreamHandler
        chatId={chatId}
        urlRequest={validatedUrl.data}
        chatIdUrlsMap={chatIdUrlsMap}
        user_id={userProfileWithActiveSub?.id}
        initialLinksTrees={initialUserLinksTrees}
      />
    </>
  );
}
