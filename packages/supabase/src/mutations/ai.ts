'use server';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '@llml/supabase/server';
import { getUserCached } from '../queries';
import type {
  Chat,
  Messages as DBMessage,
  User,
  VisibilityType,
} from '../types';

export async function saveNewChat({
  chat_id,
  user_id,
  title,
  visibility,
}: {
  chat_id: string;
  user_id: User['id'];
  title: Chat['title'];
  visibility: VisibilityType;
}) {
  try {
    const supabase = await supabaseServerClient();
    const {
      data: { user },
      error: getUserError,
    } = await getUserCached(supabase);

    if (!user) {
      return new Error('Unauthorized!');
    }

    if (getUserError) throw getUserError;

    const { error } = await supabase.from('chat').insert({
      title,
      user_id,
      id: chat_id,
      visibility: visibility,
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
  parts,
}: Omit<DBMessage, 'created_at' | 'updated_at'>) {
  try {
    const supabase = await supabaseServerClient();
    const {
      data: { user },
      error: getUserError,
    } = await getUserCached(supabase);

    if (!user) {
      return new Error('Unauthorized!');
    }

    if (getUserError) throw getUserError;

    const { error } = await supabase.from('messages').upsert({
      id,
      chat_id,
      user_id,
      role,
      content,
      parts,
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
  try {
    const supabase = await supabaseServerClient();
    const {
      data: { user },
      error: getUserError,
    } = await getUserCached(supabase);

    if (!user) {
      return new Error('Unauthorized!');
    }

    if (getUserError) throw getUserError;

    const { error } = await supabase.from('messages').upsert([...DBmessages]);
    if (error) throw error;
  } catch (error) {
    logger.error(error);

    throw error;
  }
}

export async function deleteChatById({ id }: { id: Chat['id'] }) {
  try {
    // Throw test error
    // throw new Error('Test error: Delete operation failed');

    const supabase = await supabaseServerClient();
    const {
      data: { user },
      error,
    } = await getUserCached(supabase);

    if (!user || !user.id) {
      return new Error('Unauthorized!');
    }

    if (error) throw error;

    const { error: deleteError } = await supabase
      .from('chat')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (deleteError) throw deleteError;
  } catch (error) {
    console.error('Failed to delete chat by id from database');
    throw error;
  }
}

export async function deleteAllChatById() {
  try {
    // Throw test error
    // throw new Error('Test error: Delete operation failed');

    const supabase = await supabaseServerClient();
    const {
      data: { user },
      error,
    } = await getUserCached(supabase);

    if (!user || !user.id) {
      return new Error('Unauthorized!');
    }

    if (error) throw error;

    const { error: deleteError } = await supabase
      .from('chat')
      .delete()
      .eq('user_id', user.id);

    if (deleteError) throw deleteError;
  } catch (error) {
    console.error('Failed to delete all chat from database');
    throw error;
  }
}

export async function toggleChatFavorite({
  chat_id,
  isFavorited,
}: {
  chat_id: string;
  isFavorited: boolean;
}) {
  try {
    const supabase = await supabaseServerClient();
    const {
      data: { user },
      error,
    } = await getUserCached(supabase);

    if (!user || !user.id) {
      return new Error('Unauthorized!');
    }

    if (error) throw error;

    if (!isFavorited) {
      const { error } = await supabase
        .from('user_favorite_chats')
        .upsert({ user_id: user.id, chat_id });

      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('user_favorite_chats')
        .delete()
        .match({ user_id: user.id, chat_id });

      if (error) throw error;
    }
  } catch (error) {
    console.error('Failed to update chat favorite status:', error);
    throw error;
  }
}

export async function deleteMessagesByChatIdAfterCreatedAt({
  chat_id,
  message_created_at,
}: {
  chat_id: Chat['id'];
  message_created_at: DBMessage['created_at'];
}) {
  try {
    const supabase = await supabaseServerClient();
    const {
      data: { user },
      error,
    } = await getUserCached(supabase);

    if (!user || !user.id) {
      return new Error('Unauthorized!');
    }

    if (error) throw error;

    const { error: deleteError } = await supabase
      .from('messages')
      .delete()
      .eq('chat_id', chat_id)
      .gte('created_at', message_created_at);

    if (deleteError) throw deleteError;
  } catch (error) {
    console.error('Failed to delete messages by chat id from database');
    throw error;
  }
}
