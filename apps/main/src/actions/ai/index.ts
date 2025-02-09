'use server';
import { type Message, generateText } from 'ai';

import { DEFAULT_MODEL_NAME, type Model, customModel } from '@/lib/ai/models';

export async function generateTitleFromUserMessage({
  message,
  model,
}: {
  message: Message;
  model?: Model;
}) {
  const { text: title } = await generateText({
    model: customModel(DEFAULT_MODEL_NAME),
    system: `\n
    - you will generate a short title based on the first message a user begins a conversation with
    - ensure it is not more than 80 characters long
    - the title should be a summary of the user's message
    - do not use quotes or colons`,
    prompt: JSON.stringify(message),
  });

  return title;
}

// export async function deleteTrailingMessages({  message_id }: { message_id: string }) {
//   const message = await getMessageById({ message_id });
//   if (!message) return;
//   await deleteMessagesByChatIdAfterTimestamp({
//     chat_id: message.chat_id,
//     timestamp: message.created_at,
//   });
// }

// export async function updateChatVisibility({
//   chatId,
//   visibility,
// }: {
//   chatId: string;
//   visibility: VisibilityType;
// }) {
//   await updateChatVisiblityById({ id: chatId, visibility });
// }
