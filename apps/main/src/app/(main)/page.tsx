import { DataStreamHandler } from '@/components/chat/data-stream-handler';
import { HomeChat } from '@/components/chat/home-chat';
// import { FooterLinks } from '@/components/footer/footer';
import { getSelectedModel } from '@/lib/ai/cookies';
import { generateUUID } from '@/lib/ai/id-generator';
import { getGuestId } from '@/utils/guest';
import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
import {
  // getUserLinksTrees,
  getUserProfileCached,
} from '@llml/supabase/queries';
import { cookies } from 'next/headers';

export const metadata = {
  title: 'Browse the Web with AI',
};

export default async function MainPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const chatId = generateUUID();
  const browserTargetUrl = (await cookies()).get('browser-target-url')?.value;
  const validatedUrl = validateAndTransformUrl(browserTargetUrl as string);

  const guest_id = await getGuestId();
  const selectedModelId = await getSelectedModel();
  const userProfile = await getUserProfileCached();

  // no need to get user links trees for home page
  // const { linksTrees: initialUserLinksTrees, chatIdUrlsMap } =
  //   await getUserLinksTrees({
  //     user_id: userProfile?.id,
  //     chat_id: chatId,
  //   });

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
        urlRequest={validatedUrl.data}
        // chatIdUrlsMap={chatIdUrlsMap}
        // initialLinksTrees={initialUserLinksTrees}
      />
      {/* <footer className="-translate-x-1/2 fixed inset-x-1/2 bottom-2 w-full opacity-80 dark:opacity-50">
        <FooterLinks isHome={true} className="mx-auto w-fit translate-x-5" />
      </footer> */}
    </>
  );
}
