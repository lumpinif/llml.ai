import {
  deleteAllChatById,
  deleteChatById,
  toggleChatFavorite,
} from '@llml/supabase/mutations';
import type { Chat, VisibilityType } from '@llml/supabase/types';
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

  const deleteAllChatMutate = () =>
    mutate(
      async () => {
        await deleteAllChatById();
        return [];
      },
      {
        optimisticData: () => [],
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
          user_id: '',
          isUpdatingTitle: true,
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
            user_id: '',
            isUpdatingTitle: true,
          };
          return [optimisticChat, ...currentChats];
        },
        rollbackOnError: true,
        populateCache: false,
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
