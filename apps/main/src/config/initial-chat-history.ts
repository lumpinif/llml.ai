import type { ChatWithUserFavorite } from '@llml/supabase/types';

const now = new Date().toISOString();

export const initialChatHistory: ChatWithUserFavorite[] = [
  {
    id: 'why-llml',
    title: 'Why llml.ai?',
    description: null,
    created_at: now,
    updated_at: now,
    last_message_at: now,
    model: 'gpt-4',
    temperature: 0.7,
    user_id: 'system',
    visibility: 'public',
    user_favorite_chat: [
      {
        chat_id: 'why-llml',
        created_at: now,
        updated_at: null,
        user_id: 'system',
      },
    ],
  },
  {
    id: 'full-markdown-showcase',
    title: 'Full Markdown Showcase',
    description: null,
    created_at: now,
    updated_at: now,
    last_message_at: now,
    model: 'gpt-4',
    temperature: 0.7,
    user_id: 'system',
    visibility: 'public',
    user_favorite_chat: [
      {
        chat_id: 'full-markdown-showcase',
        created_at: now,
        updated_at: null,
        user_id: 'system',
      },
    ],
  },
];
