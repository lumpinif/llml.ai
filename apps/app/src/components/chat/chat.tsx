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
    handleSubmit,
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
    },
    onError: (error) => {
      toast.error(`Error in chat: ${error.message}`);
    },
  });

  useEffect(() => {
    setMessages(initialMessages);
  }, [chatId]);

  // const handleMessageSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  //   if (isLoading) {
  //     return;
  //   }
  //   e.preventDefault();
  //   if (!input.trim()) return;
  //   void append({ content: input, role: 'user' });
  //   window.history.replaceState({}, '', `/chat/${chatId}`);
  //   setInput('');
  // };

  // const handleEnter = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
  //   if (e.key === 'Enter' && !e.shiftKey) {
  //     e.preventDefault();
  //     handleMessageSubmit(e as unknown as React.FormEvent<HTMLFormElement>);
  //   }
  // };

  const handleSubmitMessage = () => {
    if (isLoading) {
      return;
    }
    if (!input.trim()) return;
    void append({ content: input, role: 'user' });
    window.history.replaceState({}, '', `/chat/${chatId}`);
    setInput('');
  };

  const Intro = (
    <section className="flex h-full min-h-[40vh] min-w-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-scroll text-center">
      <div className="max-w-[24rem] space-y-4">
        <h1 className="font-semibold text-3xl text-primary tracking-tight">
          LLML Chat
        </h1>
        <div className="text-muted-foreground/80 text-xs">
          Begin your conversation...
        </div>
      </div>
    </section>
  );

  return (
    <MessagesArea messages={messages}>
      {/* {messages.length ? (
        <MessagesList
          chatId={chatId}
          messages={messages}
          isLoading={isLoading}
        />
      ) : (
        Intro
      )} */}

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

      {/* <form
        onSubmit={handleSubmit}
        className={cn(
          'mx-auto flex w-full gap-2 rounded-t-2xl bg-background/50 md:max-w-2xl 2xl:max-w-3xl',
          className,
        )}
      >
        <AutoResizeChatInput
          value={input}
          onKeyDown={handleEnter}
          onChange={(v) => setInput(v)}
          placeholder="Enter a message"
          submitButtonProps={{
            onClick: handleSubmit,
            disabled: isLoading || !input.trim(),
          }}
          selectedModelId={selectedModelId}
          disabled={isLoading}
        />
      </form> */}
    </MessagesArea>
  );
}
