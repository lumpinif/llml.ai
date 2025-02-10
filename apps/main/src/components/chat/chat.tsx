'use client';

import type { Chat as ChatType, VisibilityType } from '@llml/supabase/types';

import type { Message } from 'ai';

import { useChat } from 'ai/react';

import {
  ChatInput,
  ChatInputSubmit,
  ChatInputTextArea,
} from '@llml/ui/components/chat/chat-input';
import { toast } from 'sonner';

import { useChatHistory } from '@/hooks/use-chat-history';
import { generateUUID } from '@/lib/ai/id-generator';
import { MessagesArea } from './messages-area';
import { ModelSelector } from './model-selector';

export function Chat({
  chatId,
  user_id,
  query,
  className,
  selectedModelId,
  initialMessages = [],
  selectedVisibilityType = 'private',
}: {
  chatId: string;
  initialMessages?: Array<Message>;
  query?: string;
  user_id?: string;
  className?: string;
  selectedModelId: string;
  selectedVisibilityType?: VisibilityType;
}) {
  const { data: chatHistory, mutate } = useChatHistory(user_id);
  const {
    data,
    messages,
    input,
    isLoading,
    setMessages,
    stop,
    append,
    setInput,
    handleInputChange,
  } = useChat({
    // id: 'CHAT_ID',
    api: '/api/ai/chat',
    initialMessages,
    body: {
      chatId,
      modelId: selectedModelId,
      visibilityType: selectedVisibilityType,
    },
    experimental_throttle: 100,
    sendExtraMessageFields: true,
    generateId: generateUUID,
    onError: (error) => {
      toast.error(error.message || 'An error occurred during the chat');

      // set the last message to an error message
      setMessages((messages) => {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage) {
          lastMessage.content =
            error.message || 'An error occurred during the chat';
        }
        return messages;
      });
    },
    onFinish: (message) => {
      if (!message.content.trim()) {
        toast.error('Received an empty response. Please try again.', {
          duration: 10000,
        });
        setMessages((messages) => messages.filter((m) => m.id !== message.id));
        return;
      }

      const isNewChat = !chatHistory?.find((chat) => chat.id === chatId);

      if (isNewChat) {
        mutate(
          (currentChats: ChatType[] = []) => {
            // Mark this chat as updating in the cache
            return currentChats.map((chat) =>
              chat.id === chatId ? { ...chat, isUpdatingTitle: true } : chat,
            );
          },
          {
            revalidate: true,
            populateCache: true,
          },
        );
      }

      // Force revalidation to get the latest chat history with updated timestamps
      mutate(undefined, { revalidate: true });
    },
  });

  const handleSubmitMessage = () => {
    if (isLoading || !input.trim()) return;

    const isNewChat = !chatHistory?.find((chat) => chat.id === chatId);
    if (isNewChat) {
      const now = new Date().toISOString();
      // Optimistically add new chat with user input as title
      mutate(
        async (currentChats: ChatType[] = []) => {
          const optimisticChat = {
            id: chatId,
            title: input.trim(),
            created_at: now,
            updated_at: now,
            last_message_at: now,
            model: selectedModelId,
            temperature: 0.7,
            visibility: selectedVisibilityType ?? 'private',
            description: null,
            user_id: '',
          };

          return [optimisticChat, ...currentChats];
        },
        {
          optimisticData: (currentChats: ChatType[] = []) => {
            const now = new Date().toISOString();
            return [
              {
                id: chatId,
                title: input.trim(),
                created_at: now,
                updated_at: now,
                last_message_at: now,
                model: selectedModelId,
                temperature: 0.7,
                visibility: selectedVisibilityType ?? 'private',
                description: null,
                user_id: '',
              },
              ...currentChats,
            ];
          },
          rollbackOnError: true,
          populateCache: false,
          revalidate: false,
        },
      );
    }

    void append({ content: input, role: 'user' });
    window.history.replaceState({}, '', `/chat/${chatId}`);
    setInput('');
  };

  return (
    <>
      <MessagesArea messages={messages} isLoading={isLoading}>
        {/* {<pre>{JSON.stringify(chatId)}</pre>}  */}
        {/* <pre>data: {JSON.stringify(data, null, 2)}</pre> */}
        {/* <pre>messages: {JSON.stringify(messages, null, 2)}</pre> */}
        <div className="mx-auto w-full max-w-2xl px-2 py-4 2xl:max-w-4xl">
          <ChatInput
            onStop={stop}
            value={input}
            loading={isLoading}
            onChange={handleInputChange}
            onSubmit={handleSubmitMessage}
          >
            <ChatInputTextArea />
            <ChatInputSubmit>
              <ModelSelector selectedModelId={selectedModelId} />
            </ChatInputSubmit>
          </ChatInput>
        </div>
      </MessagesArea>
    </>
  );
}
