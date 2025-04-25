'use server';

import type { Messages as DBMessages } from '@llml/supabase/types';
import { type Message, generateText } from 'ai';

import { DEFAULT_MODEL_NAME, type Model, customModel } from '@/lib/ai/models';
import { deleteMessagesByChatIdAfterCreatedAt } from '@llml/supabase/mutations';
import { getMessageById } from '@llml/supabase/queries';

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

export async function deleteTrailingMessages({
  message_id,
}: { message_id: DBMessages['id'] }) {
  const message = await getMessageById({ id: message_id });
  if (!message) return;
  await deleteMessagesByChatIdAfterCreatedAt({
    chat_id: message.chat_id,
    message_created_at: message.created_at,
  });
}

// export async function updateChatVisibility({
//   chatId,
//   visibility,
// }: {
//   chatId: string;
//   visibility: VisibilityType;
// }) {
//   await updateChatVisiblityById({ id: chatId, visibility });
// }
