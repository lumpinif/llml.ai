import type { Chats } from '@llml/supabase/types';
import { isToday, isYesterday, subMonths, subWeeks } from 'date-fns';

export type GroupedChats = {
  today: Chats[];
  yesterday: Chats[];
  lastWeek: Chats[];
  lastMonth: Chats[];
  older: Chats[];
  demo: Chats[];
};

export const groupChatsByDate = (chats: Array<Chats>): GroupedChats => {
  if (!chats || !Array.isArray(chats)) {
    return {
      today: [],
      yesterday: [],
      lastWeek: [],
      lastMonth: [],
      older: [],
      demo: [],
    };
  }

  // Use local time for display grouping since that's what makes sense to users
  const now = new Date();
  const oneWeekAgo = subWeeks(now, 1);
  const oneMonthAgo = subMonths(now, 1);

  return chats.reduce(
    (groups, chat) => {
      const lastModifiedDate = new Date(chat.updated_at);

      if (isToday(lastModifiedDate)) {
        groups.today.push(chat);
      } else if (isYesterday(lastModifiedDate)) {
        groups.yesterday.push(chat);
      } else if (lastModifiedDate >= oneWeekAgo) {
        groups.lastWeek.push(chat);
      } else if (lastModifiedDate >= oneMonthAgo) {
        groups.lastMonth.push(chat);
      } else if (chat.created_at === 'demo') {
        groups.demo.push(chat);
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
      demo: [],
    } as GroupedChats,
  );
};
