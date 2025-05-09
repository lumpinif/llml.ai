'use server';

import type { Messages as DBMessages } from '@llml/supabase/types';
import {
  type LanguageModel,
  type LanguageModelV1,
  type Message,
  generateText,
} from 'ai';

import { DEFAULT_MODEL } from '@/lib/ai/models';
import { openproviders } from '@/lib/ai/openproviders';
import {
  deleteMessagesByChatIdAfterCreatedAt,
  deleteMessagesById,
} from '@llml/supabase/mutations';
import { getMessageById } from '@llml/supabase/queries';

export async function generateTitleFromUserMessage({
  message,
  modelInstance,
}: {
  message: Message;
  modelInstance: LanguageModel | LanguageModelV1;
}) {
  const { text: title } = await generateText({
    model: openproviders(DEFAULT_MODEL) ?? modelInstance,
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
  including_current_message,
}: {
  message_id: DBMessages['id'];
  including_current_message?: boolean;
}) {
  const message = await getMessageById({ id: message_id });
  if (!message) return;
  await deleteMessagesByChatIdAfterCreatedAt({
    including_current_message,
    chat_id: message.chat_id,
    message_created_at: message.created_at,
  });
}

export async function deleteMessage({
  message_id,
}: {
  message_id: DBMessages['id'];
}) {
  await deleteMessagesById({
    id: message_id,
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
