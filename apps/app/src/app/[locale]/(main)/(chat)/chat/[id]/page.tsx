import { Chat } from '@/components/chat/chat';
import { temporaryMessages } from '@/components/chat/temporary-chat';
import { getSelectedModel } from '@/lib/ai/cookies';

export default async function ChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id: chatId } = await params;
  const resolvedSearchParams = await searchParams;
  const selectedModelId = await getSelectedModel();

  return (
    <>
      {/* <h1>chatid: {chatId}</h1>  */}
      {/* <p>q param: {resolvedSearchParams.q}</p> */}
      <Chat
        chatId={chatId}
        selectedModelId={selectedModelId}
        initialMessages={temporaryMessages}
      />
    </>
  );
}
