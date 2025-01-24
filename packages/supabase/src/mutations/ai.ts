'use server';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '@llml/supabase/server';
import type { Chat, Message, User } from '../types';

export async function saveNewChat(
  chat_id: string,
  user_id: User['id'],
  title: Chat['title'],
) {
  const supabase = await supabaseServerClient();

  try {
    await supabase
      .from('chat')
      .insert({
        id: chat_id,
        user_id,
        title,
      })
      .throwOnError();
  } catch (error) {
    logger.error(error);

    throw error;
  }
}

export async function saveMessages({
  messages,
}: {
  messages: Message[];
}) {
  const supabase = await supabaseServerClient();

  try {
    await supabase.from('message').insert(messages).throwOnError();
  } catch (error) {
    logger.error(error);

    throw error;
  }
}
