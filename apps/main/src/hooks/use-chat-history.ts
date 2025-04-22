import {
  deleteAllChatById,
  deleteChatById,
  toggleChatFavorite,
} from '@llml/supabase/mutations';
import type { Chat, VisibilityType } from '@llml/supabase/types';
import useSWR from 'swr';
import { fetcher } from '../utils/fetcher';

//TODO: IMPLEMENT THE LocalStorage Based Persistent Cache

export function useChatHistory(
  user_id?: string,
  initialData: Array<Chat> | null = null,
  is_guest?: boolean,
) {
  const key = user_id ? ('/api/ai/chat/history' as const) : 'chat-history';

  const { data, isValidating, mutate, ...rest } = useSWR<Array<Chat>>(
    key,
    user_id && !is_guest ? fetcher : null,
    {
      fallbackData: initialData ?? [],
    },
  );

  const deleteChatMutate = (chatId: Chat['id']) =>
    mutate(
      async (currentChats: Chat[] = []) => {
        if (user_id && !is_guest) {
          await deleteChatById({ id: chatId });
        }
        return currentChats.filter((chat) => chat.id !== chatId);
      },
      {
        optimisticData: (currentChats: Chat[] = []) =>
          currentChats.filter((chat) => chat.id !== chatId),
        rollbackOnError: (error: unknown) => {
          // Don't rollback on navigation aborts
          return error instanceof Error && error.name !== 'AbortError';
        },
        revalidate: true,
        populateCache: true,
      },
    );

  const deleteAllChatMutate = () =>
    mutate(
      async () => {
        if (user_id && !is_guest) {
          await deleteAllChatById();
        }
        return [];
      },
      {
        optimisticData: () => [],
        rollbackOnError: (error: unknown) => {
          // Don't rollback on navigation aborts
          return error instanceof Error && error.name !== 'AbortError';
        },
        revalidate: true,
        populateCache: true,
      },
    );

  const toggleChatFavoriteMutate = (chatId: Chat['id'], isFavorited: boolean) =>
    mutate(
      async (currentChats: Chat[] = []) => {
        if (user_id && !is_guest) {
          await toggleChatFavorite({
            chat_id: chatId,
            isFavorited,
          });
        }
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

  const addNewChatMutate = ({
    chatId,
    input,
    selectedModelId,
    selectedVisibilityType,
  }: {
    chatId: Chat['id'];
    input: string;
    selectedModelId: string;
    selectedVisibilityType: VisibilityType;
  }) =>
    mutate(
      async (currentChats: Chat[] = []) => {
        const optimisticChat = {
          id: chatId,
          title: input.trim(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          last_message_at: new Date().toISOString(),
          model: selectedModelId,
          temperature: 0.7,
          visibility: selectedVisibilityType ?? 'private',
          description: null,
          user_id: user_id ?? '',
          isUpdatingTitle: user_id && !is_guest,
        };

        // Return optimistic chat without clearing isUpdatingTitle
        return [optimisticChat, ...currentChats];
      },
      {
        optimisticData: (currentChats: Chat[] = []) => {
          const optimisticChat = {
            id: chatId,
            title: input.trim(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            last_message_at: new Date().toISOString(),
            model: selectedModelId,
            temperature: 0.7,
            visibility: selectedVisibilityType ?? 'private',
            description: null,
            user_id: user_id ?? '',
            isUpdatingTitle: user_id && !is_guest,
          };
          return [optimisticChat, ...currentChats];
        },
        rollbackOnError: true,
        populateCache: true,
        revalidate: false,
      },
    );

  return {
    ...rest,
    data,
    isValidating,
    mutate,
    deleteAllChatMutate,
    addNewChatMutate,
    deleteChatMutate,
    toggleChatFavoriteMutate,
  };
}
