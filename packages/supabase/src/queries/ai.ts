'server-only';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '@llml/supabase/server';
import type { Chat, Profile } from '@llml/supabase/types';

export async function getChatsByUserId({
  user_id,
}: {
  user_id: Profile['id'];
}) {
  try {
    const supabase = await supabaseServerClient();
    const { data, error } = await supabase
      .from('chat')
      .select(`
        *,
        user_favorite_chat (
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

export async function getChatById({ id }: { id: Chat['id'] }) {
  try {
    const supabase = await supabaseServerClient();
    const { data, error } = await supabase
      .from('chat')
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

export async function getChatWithMessagesByChatId({ id }: { id: Chat['id'] }) {
  try {
    const supabase = await supabaseServerClient();

    const { data, error } = await supabase
      .from('chat')
      .select(`
          id,
          message!message_chat_id_fkey (*)
        `)
      .eq('id', id)
      .order('created_at', { referencedTable: 'message', ascending: true })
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
