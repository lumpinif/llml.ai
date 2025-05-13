import { DataStreamHandler } from '@/components/chat/data-stream-handler';
import { HomeChat } from '@/components/chat/home-chat';
import { WHY_LLML_MESSAGES } from '@/config/default-chat-messages';
import { getSelectedModel } from '@/lib/ai/cookies';
import { generateUUID } from '@/lib/ai/id-generator';
import { getGuestId } from '@/utils/guest';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import { getUserProfileCached } from '@llml/supabase/queries';

export const metadata = {
  title: 'Why LLML?',
};

export default async function IntroPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const chatId = generateUUID();
  const url = (await searchParams).url as string;
  const validatedUrl = validateAndTransformUrl(url);

  const guest_id = await getGuestId();
  const selectedModelId = await getSelectedModel();
  const userProfile = await getUserProfileCached();

  return (
    <>
      <HomeChat
        chatId={chatId}
        guest_id={guest_id}
        userProfile={userProfile}
        selectedModelId={selectedModelId}
        initialMessages={WHY_LLML_MESSAGES}
      />
      <DataStreamHandler
        chatId={chatId}
        user_id={userProfile?.id}
        urlRequest={validatedUrl.data}
      />
    </>
  );
}
