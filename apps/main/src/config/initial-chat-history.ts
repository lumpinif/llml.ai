import type { ChatWithUserFavorite } from '@llml/supabase/types';

const now = new Date().toISOString();

export const DEMOCHATHISTORY: ChatWithUserFavorite[] = [
  {
    id: 'why-llml',
    title: 'Why llml.ai?',
    description: null,
    created_at: 'demo',
    updated_at: '',
    last_message_at: '',
    model: 'gpt-4',
    temperature: 0.6,
    user_id: 'system',
    visibility: 'public',
    user_favorite_chats: [
      // {
      //   chat_id: 'why-llml',
      //   created_at: '',
      //   updated_at: '',
      //   user_id: 'system',
      // },
    ],
  },
  {
    id: 'full-markdown-showcase',
    title: 'Full Markdown Showcase',
    description: null,
    created_at: 'demo',
    updated_at: '',
    last_message_at: '',
    model: 'gpt-4',
    temperature: 0.6,
    user_id: 'system',
    visibility: 'public',
    user_favorite_chats: [
      // {
      //   chat_id: 'full-markdown-showcase',
      //   created_at: '',
      //   updated_at: '',
      //   user_id: 'system',
      // },
    ],
  },
];
