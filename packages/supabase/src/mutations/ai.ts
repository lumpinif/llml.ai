'use server';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '@llml/supabase/server';
import type { Chat, Message as DBMessage, User } from '../types';

export async function saveNewChat({
  chat_id,
  user_id,
  title,
}: {
  chat_id: string;
  user_id: User['id'];
  title: Chat['title'];
}) {
  const supabase = await supabaseServerClient();

  try {
    const { error } = await supabase.from('chat').insert({
      title,
      user_id,
      id: chat_id,
    });

    if (error) throw error;
  } catch (error) {
    logger.error(error);

    throw error;
  }
}

export async function saveMessage({
  id,
  chat_id,
  user_id,
  role,
  content,
  tokens,
  created_at,
}: Omit<DBMessage, 'updated_at'>) {
  const supabase = await supabaseServerClient();

  try {
    const { error } = await supabase.from('message').insert({
      id,
      chat_id,
      user_id,
      role,
      content,
      tokens,
      created_at,
    });
    if (error) throw error;
  } catch (error) {
    logger.error(error);

    throw error;
  }
}

export async function saveMessages({
  DBmessages,
}: {
  DBmessages: Omit<DBMessage, 'created_at' | 'updated_at'>[];
}) {
  const supabase = await supabaseServerClient();

  try {
    const { error } = await supabase.from('message').insert([...DBmessages]);
    if (error) throw error;
  } catch (error) {
    logger.error(error);

    throw error;
  }
}
