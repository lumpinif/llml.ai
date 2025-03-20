'use client';

import type {
  Chat as ChatType,
  UserProfileWithActiveSub,
  VisibilityType,
} from '@llml/supabase/types';

import type { UIMessage } from 'ai';

import { useChat } from '@ai-sdk/react';

import {
  ChatInput,
  ChatInputTextArea,
  ChatInputToolBar,
} from '@llml/ui/components/chat/chat-input';
import { toast } from 'sonner';

import { useChatHistory } from '@/hooks/use-chat-history';
import { generateUUID } from '@/lib/ai/id-generator';
import { Button } from '@llml/ui/components/ui/button';
import { cn } from '@llml/ui/lib/utils';
import { AlertTriangle } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { parseAsString, useQueryState } from 'nuqs';
import { useState } from 'react';
import { useArtifacts } from '../artifacts/artifacts-context';
import { IntroHero } from '../hero/intro-hero';
import { ChatDebugger } from './debugger/chat-debugger';
import { MessagesArea } from './messages-area';
import { ModelSelector } from './model-selector';

type ChatProps = {
  chatId: string;
  query?: string;
  user_id?: string;
  className?: string;
  isDemoMode?: boolean;
  isReadonly?: boolean;
  selectedModelId: string;
  initialMessages?: Array<UIMessage>;
  selectedVisibilityType?: VisibilityType;
  userProfileWithActiveSub?: UserProfileWithActiveSub | null;
};

export function Chat({
  chatId,
  user_id,
  query,
  className,
  isDemoMode,
  isReadonly,
  selectedModelId,
  initialMessages = [],
  selectedVisibilityType = 'private',
  userProfileWithActiveSub,
}: ChatProps) {
  const [tab] = useQueryState('tab', parseAsString.withDefault('chat'));
  const {
    data: chatHistory,
    mutate,
    addNewChatMutate,
  } = useChatHistory(user_id);

  const router = useRouter();
  const {
    data,
    stop,
    input,
    status,
    error,
    reload,
    append,
    setInput,
    messages,
    setMessages,
    handleInputChange,
  } = useChat({
    id: chatId,
    api: '/api/ai/chat',
    initialMessages,
    body: {
      chatId,
      modelId: selectedModelId,
      visibilityType: selectedVisibilityType,
    },
    // experimental_throttle: 100,
    sendExtraMessageFields: true,
    generateId: generateUUID,
    onError: (error) => {
      toast.error('An error occurred during the chat');
      console.log('[Error] Chat message:', error.message);

      // set the last message to an error message
      setMessages((messages) => {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage) {
          lastMessage.content = 'An error occurred during the chat';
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
        router.refresh();
      } else {
        // Force revalidation to get the latest chat history with updated timestamps
        mutate(undefined, { revalidate: true });
      }
    },
  });

  const pathname = usePathname();
  const isDemoPages =
    pathname === '/chat/why-llml' ||
    pathname === '/chat/full-markdown-showcase';

  const isStreaming = status === 'streaming';
  const isSubmitted = status === 'submitted';
  const isReady = status === 'ready';
  const isError = status === 'error';

  const isAttachment = true;

  const handleSubmitMessage = () => {
    if (isStreaming || !input.trim()) return;

    const isNewChat = !chatHistory?.find((chat) => chat.id === chatId);
    if (isNewChat) {
      // optimistically add new chat
      addNewChatMutate({
        chatId,
        input,
        selectedModelId,
        selectedVisibilityType,
      });
    }

    // append user message or body if needed
    if (isReady || isError) void append({ content: input, role: 'user' });

    if (user_id)
      window.history.replaceState(
        {},
        '',
        tab === 'chat' ? `/chat/${chatId}` : `/chat/${chatId}?tab=${tab}`,
      );

    // clear input
    setInput('');
  };

  const placeholder = 'What would you like me to do?';

  const [showAnonymousWarning, setShowAnonymousWarning] = useState(
    !isDemoPages,
  );

  // Use the artifacts context for toggling visibility
  const { isVisible, toggleVisibility } = useArtifacts();

  // State for debugger visibility
  const [showDebugger, setShowDebugger] = useState(false);

  if (messages.length === 0) {
    return (
      <IntroHero>
        <div className={cn('z-50 w-full max-w-2xl 2xl:max-w-4xl', className)}>
          <ChatInput
            variant="default"
            onStop={stop}
            value={input}
            isStreaming={isStreaming}
            isSubmitted={isSubmitted}
            isAttachment={isAttachment}
            onChange={handleInputChange}
            onSubmit={handleSubmitMessage}
            isShowCallToUpdate={pathname === '/'}
            userProfileWithActiveSub={userProfileWithActiveSub}
            className="shadow-md transition-all duration-200 ease-out focus-within:shadow-lg hover:shadow-lg"
          >
            <ChatInputTextArea placeholder={placeholder} />
            <ChatInputToolBar>
              <ModelSelector selectedModelId={selectedModelId} />
              <Button
                variant="outline"
                size="sm"
                onClick={toggleVisibility}
                className="ml-2"
              >
                {isVisible ? 'Hide Artifacts' : 'Show Artifacts'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDebugger(!showDebugger)}
                className="ml-2"
              >
                {showDebugger ? 'Hide Debugger' : 'Show Debugger'}
              </Button>
            </ChatInputToolBar>
          </ChatInput>
        </div>
      </IntroHero>
    );
  }

  return (
    <MessagesArea
      reload={reload}
      messages={messages}
      className={className}
      isStreaming={isStreaming}
      setMessages={setMessages}
      isSubmitted={isSubmitted}
    >
      <div className="mx-auto w-full max-w-2xl px-2 pb-2 2xl:max-w-4xl">
        {!user_id && showAnonymousWarning && (
          <div className="mb-4 flex items-center justify-between rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 text-sm dark:border-amber-800/30 dark:bg-amber-900/20 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4" />
              <p>
                You are in anonymous mode. Chat history will be lost if you
                leave the page.
              </p>
            </div>
            <Button
              variant="outline"
              className=" text-amber-800 hover:text-amber-900 dark:text-amber-200 dark:hover:text-amber-100"
              onClick={() => setShowAnonymousWarning(false)}
            >
              OK
            </Button>
          </div>
        )}

        <ChatInput
          onStop={stop}
          value={input}
          isStreaming={isStreaming}
          isSubmitted={isSubmitted}
          isAttachment={isAttachment}
          onChange={handleInputChange}
          onSubmit={handleSubmitMessage}
          userProfileWithActiveSub={userProfileWithActiveSub}
        >
          <ChatInputTextArea />
          <ChatInputToolBar>
            <ModelSelector selectedModelId={selectedModelId} />
            <Button
              variant="outline"
              size="sm"
              onClick={toggleVisibility}
              className="ml-2"
            >
              {isVisible ? 'Hide Artifacts' : 'Show Artifacts'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDebugger(!showDebugger)}
              className="ml-2"
            >
              {showDebugger ? 'Hide Debugger' : 'Show Debugger'}
            </Button>
          </ChatInputToolBar>
        </ChatInput>
      </div>

      {/* Chat Debugger */}
      {showDebugger && (
        <ChatDebugger
          data={data}
          error={error}
          chatId={chatId}
          status={status}
          messages={messages}
          onClose={() => setShowDebugger(false)}
        />
      )}
    </MessagesArea>
  );
}
