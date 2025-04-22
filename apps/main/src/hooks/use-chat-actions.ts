import type { Chat } from '@llml/supabase/types';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { toast } from 'sonner';

interface UseChatActionsProps {
  user_id?: string;
  currentParamsId?: string | string[] | undefined;
  deleteChatMutate: (chatId: Chat['id']) => Promise<Array<Chat> | undefined>;
  toggleChatFavoriteMutate: (
    chatId: Chat['id'],
    isFavorited: boolean,
  ) => Promise<Array<Chat> | undefined>;
  deleteAllChatMutate?: () => Promise<Array<Chat> | undefined>;
}

export function useChatHistoryActions({
  user_id,
  currentParamsId,
  deleteChatMutate,
  toggleChatFavoriteMutate,
  deleteAllChatMutate,
}: UseChatActionsProps) {
  const router = useRouter();

  const handleDelete = useCallback(
    async (chatId: string) => {
      if (!user_id) return;

      try {
        toast.promise(deleteChatMutate(chatId), {
          loading: 'Deleting chat...',
          success: () => {
            // If we're currently viewing the chat that was deleted, redirect to home
            if (
              chatId === currentParamsId ||
              currentParamsId?.includes(chatId)
            ) {
              router.push('/');
            }

            // Force a refresh
            router.refresh();

            return 'Chat deleted successfully';
          },
          error: 'Failed to delete chat',
        });
      } catch (error) {
        console.error('Delete chat error:', error);
      }
    },
    [user_id, currentParamsId, deleteChatMutate, router],
  );

  const handleToggleFavorite = useCallback(
    async (chatId: string, isFavorited: boolean) => {
      if (!user_id) return;

      try {
        toast.promise(toggleChatFavoriteMutate(chatId, isFavorited), {
          loading: isFavorited
            ? 'Removing from favorites...'
            : 'Adding to favorites...',
          success: () => {
            return isFavorited
              ? 'Removed from favorites'
              : 'Added to favorites';
          },
          error: 'Failed to update favorite status',
        });
      } catch (error) {
        console.error('Toggle chat favorite error:', error);
      }
    },
    [user_id, toggleChatFavoriteMutate, router],
  );

  const handleDeleteAll = useCallback(async () => {
    if (!user_id) return;

    if (!deleteAllChatMutate) return;

    try {
      toast.promise(deleteAllChatMutate(), {
        loading: 'Deleting All Chat History...',
        success: () => {
          router.push('/');

          return 'All chat history deleted successfully';
        },
        error: 'Failed to delete all chat history',
      });
    } catch (error) {
      console.error('Delete All Chat History error:', error);
    }
  }, [user_id, deleteAllChatMutate, router]);

  return {
    handleDelete,
    handleToggleFavorite,
    handleDeleteAll,
  };
}
