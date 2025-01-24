'server-only';

import { logger } from '@llml/logger';
import type { Chat, Message, TypedSupabaseClient } from '../types';
import { getUserCached } from './cached/profile';

export async function getChatByIdQuery(
  supabase: TypedSupabaseClient,
  chat_id: Chat['id'],
) {
  const {
    data: { user },
  } = await getUserCached();

  if (!user?.id) {
    return null;
  }

  try {
    const { data } = await supabase
      .from('chat')
      .select()
      .eq('id', chat_id)
      .throwOnError()
      .maybeSingle<Chat>();
    return data;
  } catch (error) {
    logger.error(error);
    throw error;
  }
}

export async function getMessageByIdQuery(
  supabase: TypedSupabaseClient,
  message_id: Message['id'],
) {
  const {
    data: { user },
  } = await getUserCached();

  if (!user?.id) {
    return null;
  }

  try {
    const { data: message } = await supabase
      .from('message')
      .select('*')
      .eq('id', message_id)
      .throwOnError()
      .maybeSingle<Message>();
    return message;
  } catch (error) {
    logger.error(error);
    throw error;
  }
}
