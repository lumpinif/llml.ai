'use client';

import type { VisibilityType } from '@llml/supabase/types';

import type { Message } from 'ai';

import { useChat } from 'ai/react';

import {
  ChatInput,
  ChatInputSubmit,
  ChatInputTextArea,
} from '@llml/ui/components/chat/chat-input';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { generateUUID } from '@/lib/ai/id-generator';
import { MessagesArea } from './messages-area';
import { ModelSelector } from './model-selector';

export function Chat({
  chatId,
  initialMessages = [],
  query,
  className,
  selectedModelId,
  selectedVisibilityType = 'private',
}: {
  chatId: string;
  initialMessages?: Array<Message>;
  query?: string;
  className?: string;
  selectedModelId: string;
  selectedVisibilityType?: VisibilityType;
}) {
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
    api: '/api/ai/chat',
    initialMessages,
    // id: 'CHAT_ID',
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
    },
    onFinish: (message) => {
      // Handle empty responses
      if (!message.content.trim()) {
        toast.error('Received an empty response. Please try again.', {
          duration: 10000,
        });
        // Remove the empty message from the chat
        // setMessages((messages) => messages.filter((m) => m.id !== message.id));
      }
    },
  });

  useEffect(() => {
    setMessages(initialMessages);
  }, [chatId]);

  const handleSubmitMessage = () => {
    if (isLoading) {
      return;
    }
    if (!input.trim()) return;
    void append({ content: input, role: 'user' });
    window.history.replaceState({}, '', `/chat/${chatId}`);
    setInput('');
  };

  return (
    <>
      <MessagesArea messages={messages} isLoading={isLoading}>
        {/* <pre>data: {JSON.stringify(data, null, 2)}</pre>
        <pre>messages: {JSON.stringify(messages, null, 2)}</pre> */}
        <div className="mx-auto w-full max-w-2xl px-2 py-4">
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
