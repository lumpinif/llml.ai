import type { Chat } from '@llml/supabase/types';
import useSWR from 'swr';
import { fetcher } from '../utils/fetcher';

export function useChatHistory(
  user_id?: string,
  initialData: Array<Chat> | null = null,
) {
  const key = user_id ? ('/api/ai/chat/history' as const) : null;

  return useSWR<Array<Chat>>(key, fetcher, {
    fallbackData:
      // initialData ??
      [],
  });
}
