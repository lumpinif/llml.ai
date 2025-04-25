'server-only';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '@llml/supabase/server';
import type {
  Chats as DBChat,
  Messages as DBMessage,
  Profiles,
} from '@llml/supabase/types';

export async function getChatsByUserId({
  user_id,
}: {
  user_id: Profiles['id'];
}) {
  try {
    const supabase = await supabaseServerClient();
    const { data, error } = await supabase
      .from('chats')
      .select(`
        *,
        user_favorite_chats (
          user_id
        )
      `)
      .eq('user_id', user_id)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Failed to get chats by user from database');
    throw error;
  }
}

export async function getChatById({ id }: { id: DBChat['id'] }) {
  try {
    const supabase = await supabaseServerClient();
    const { data, error } = await supabase
      .from('chats')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Failed to get chat by id from database');
    throw error;
  }
}

export async function getChatWithMessagesByChatId({
  id,
}: { id: DBChat['id'] }) {
  try {
    // Check if the id is a valid UUID
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!id || !uuidRegex.test(id)) {
      return null;
    }

    const supabase = await supabaseServerClient();

    const { data, error } = await supabase
      .from('chats')
      .select(`
          *,
          messages!messages_chat_id_fkey (*)
        `)
      .eq('id', id)
      .order('created_at', { referencedTable: 'messages', ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) throw error;

    if (!data) return null;

    // Transform the messages to ensure content is stringified
    // const chatWithMessages = {
    //   id: data.id,
    //   message: data.message.map((msg) => ({
    //     ...msg,
    //     content: JSON.stringify(msg.content),
    //   })),
    // };

    return data;
  } catch (error) {
    logger.error(error);
    throw error;
  }
}

export async function getMessageById({ id }: { id: DBMessage['id'] }) {
  try {
    const supabase = await supabaseServerClient();
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return data;
  } catch (error) {
    console.error('Failed to get message by id from database');
    throw error;
  }
}
