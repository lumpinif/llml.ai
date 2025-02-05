'server-only';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '../clients/server';
import type { Chat, Message, TypedSupabaseClient } from '../types';
import { getUserCached } from './cached/profile';

export async function getChatByIdQuery({
  chat_id,
  supabaseClient,
}: { chat_id: Chat['id']; supabaseClient?: TypedSupabaseClient }) {
  const {
    data: { user },
  } = await getUserCached();

  if (!user?.id) {
    return null;
  }

  try {
    const supabase = supabaseClient ?? (await supabaseServerClient());

    const { data, error } = await supabase
      .from('chat')
      .select()
      .eq('id', chat_id)
      .limit(1)
      .maybeSingle<Chat>();

    if (error) throw error;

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
    const { data: message, error } = await supabase
      .from('message')
      .select('*')
      .eq('id', message_id)
      .maybeSingle<Message>();

    if (error) throw error;
    return message;
  } catch (error) {
    logger.error(error);
    throw error;
  }
}
