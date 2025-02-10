import type { Chat } from '@llml/supabase/types';
import { isToday, isYesterday, subMonths, subWeeks } from 'date-fns';

export type GroupedChats = {
  today: Chat[];
  yesterday: Chat[];
  lastWeek: Chat[];
  lastMonth: Chat[];
  older: Chat[];
};

export const groupChatsByDate = (chats: Array<Chat>): GroupedChats => {
  if (!chats || !Array.isArray(chats)) {
    return {
      today: [],
      yesterday: [],
      lastWeek: [],
      lastMonth: [],
      older: [],
    };
  }

  // Use local time for display grouping since that's what makes sense to users
  const now = new Date();
  const oneWeekAgo = subWeeks(now, 1);
  const oneMonthAgo = subMonths(now, 1);

  return chats.reduce(
    (groups, chat) => {
      // Convert UTC database timestamp to local time for display
      const chatDate = new Date(chat.created_at);

      // Group chats based on user's local time for better UX
      if (isToday(chatDate)) {
        groups.today.push(chat);
      } else if (isYesterday(chatDate)) {
        groups.yesterday.push(chat);
      } else if (chatDate >= oneWeekAgo) {
        groups.lastWeek.push(chat);
      } else if (chatDate >= oneMonthAgo) {
        groups.lastMonth.push(chat);
      } else {
        groups.older.push(chat);
      }

      return groups;
    },
    {
      today: [],
      yesterday: [],
      lastWeek: [],
      lastMonth: [],
      older: [],
    } as GroupedChats,
  );
};
