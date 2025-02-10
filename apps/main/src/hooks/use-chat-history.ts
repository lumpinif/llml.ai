import { deleteChatById, toggleChatFavorite } from '@llml/supabase/mutations';
import type { Chat } from '@llml/supabase/types';
import useSWR from 'swr';
import { fetcher } from '../utils/fetcher';

export function useChatHistory(
  user_id?: string,
  initialData: Array<Chat> | null = null,
) {
  const key = user_id ? ('/api/ai/chat/history' as const) : null;

  const { data, isValidating, mutate, ...rest } = useSWR<Array<Chat>>(
    key,
    fetcher,
    {
      fallbackData: initialData ?? [],
    },
  );

  const deleteChatMutate = (chatId: Chat['id']) =>
    mutate(
      async (currentChats: Chat[] = []) => {
        await deleteChatById({ id: chatId });
        return currentChats.filter((chat) => chat.id !== chatId);
      },
      {
        optimisticData: (currentChats: Chat[] = []) =>
          currentChats.filter((chat) => chat.id !== chatId),
        rollbackOnError: (error: unknown) => {
          // Don't rollback on navigation aborts
          return error instanceof Error && error.name !== 'AbortError';
        },
        revalidate: false,
      },
    );

  const toggleChatFavoriteMutate = (chatId: Chat['id'], isFavorited: boolean) =>
    mutate(
      async (currentChats: Chat[] = []) => {
        await toggleChatFavorite({
          chat_id: chatId,
          isFavorited,
        });
        return currentChats;
      },
      {
        optimisticData: (currentChats: Chat[] = []) =>
          currentChats.map((chat) => {
            if (chat.id !== chatId) return chat;
            return {
              ...chat,
              user_favorite_chat: isFavorited
                ? []
                : [{ user_id: user_id, chat_id: chatId }],
            };
          }),
        rollbackOnError: (error: unknown) => {
          // Don't rollback on navigation aborts
          return error instanceof Error && error.name !== 'AbortError';
        },
        revalidate: true,
        populateCache: false,
      },
    );

  return {
    ...rest,
    data,
    isValidating,
    mutate,
    deleteChatMutate,
    toggleChatFavoriteMutate,
  };
}
