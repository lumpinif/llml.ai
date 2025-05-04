'use client';

import type {
  Chats as DBChats,
  Profiles,
  VisibilityType,
} from '@llml/supabase/types';

import type { UIMessage } from 'ai';

import { useChat } from '@ai-sdk/react';
import { useCallback } from 'react';

import {
  ChatInput,
  ChatInputTextArea,
  ChatInputToolBar,
} from '@llml/ui/components/chat/chat-input';
import { toast } from 'sonner';

import { useChatHistory } from '@/hooks/use-chat-history';
import { useUsage } from '@/hooks/use-usage';
import { generateUUID } from '@/lib/ai/id-generator';
import { isUsageLimitError } from '@/lib/errors';
import type { Usages } from '@llml/supabase/queries';
import { Button } from '@llml/ui/components/ui/button';
import { cn } from '@llml/ui/lib/utils';
import { AppWindow } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useArtifactVisibility } from '../artifact/artifact-state.context';
import { IntroHero } from '../hero/intro-hero';
import { useDeveloperMode } from '../preferences/developer-context';
import { ChatAlertBanner } from './chat-alert-banner';
import { ChatDebugger } from './debugger/chat-debugger';
import { MessagesArea } from './messages-area';
import { ModelSelector } from './model-selector';

type ChatProps = {
  chatId: string;
  query?: string;
  user_id?: string;
  guest_id?: string;
  className?: string;
  isDemoMode?: boolean;
  isReadonly?: boolean;
  selectedModelId: string;
  initialMessages?: Array<UIMessage>;
  selectedVisibilityType?: VisibilityType;
  userProfile?: Profiles | null;
};

export function Chat({
  chatId,
  user_id,
  guest_id,
  query,
  className,
  isDemoMode,
  isReadonly,
  selectedModelId,
  initialMessages = [],
  selectedVisibilityType = 'private',
  userProfile,
}: ChatProps) {
  const {
    data: chatHistory,
    mutate,
    addNewChatMutate,
  } = useChatHistory(user_id);

  let usage: Usages | undefined;
  let mutateUsage: () => void = () => {}; // Default no-op function

  // Call hooks unconditionally with the appropriate parameters
  const { usage: userUsage, mutate: userMutate } = useUsage(
    user_id ? { userId: user_id } : { userId: '' },
  );

  const { usage: guestUsage, mutate: guestMutate } = useUsage(
    guest_id ? { guestId: guest_id } : { guestId: '' },
  );

  // Then conditionally use the results
  if (user_id && userUsage) {
    usage = userUsage;
    mutateUsage = userMutate;
  } else if (guest_id && guestUsage) {
    usage = guestUsage;
    mutateUsage = guestMutate;
  }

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
      // if (error instanceof Error && isUsageLimitError(error)) {
      //   // set the last message to an error message
      //   setMessages((messages) => {
      //     const lastMessage = messages[messages.length - 1];
      //     if (lastMessage) {
      //       lastMessage.content = error.message;
      //     }
      //     return messages;
      //   });

      //   return;
      // }

      setMessages((messages) => {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage) {
          lastMessage.content = error.message;
        }
        return messages;
      });
    },
    onFinish: (message) => {
      mutateUsage();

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
          (currentChats: DBChats[] = []) => {
            // Mark this chat as updating in the cache
            return currentChats.map((chat) =>
              chat.id === chatId
                ? //CHECK IF THE USER IS GUEST
                  { ...chat, isUpdatingTitle: !!user_id }
                : chat,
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

  const isStreaming = status === 'streaming';
  const isSubmitted = status === 'submitted';
  const isReady = status === 'ready';
  const isError = status === 'error';

  const isAttachment = true;

  // Memoize callback functions to prevent unnecessary re-renders
  const memoizedStop = useCallback(() => {
    stop();
  }, [stop]);

  const memoizedReload = useCallback(
    (chatRequestOptions?: Parameters<typeof reload>[0]) => {
      return reload(chatRequestOptions);
    },
    [reload],
  );

  const memoizedHandleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      handleInputChange(e);
    },
    [handleInputChange],
  );

  const memoizedSetInput = useCallback(
    (value: React.SetStateAction<string>) => {
      setInput(value);
    },
    [setInput],
  );

  const handleSubmitMessage = useCallback(() => {
    if (isStreaming || !input.trim()) return;

    if (error != null) {
      setMessages(messages.slice(0, -1)); // remove last message
    }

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

    const url = new URL(window.location.href);
    url.pathname = `/chat/${chatId}`;
    // Do not touch url.search — preserves all nuqs/browser/query states
    window.history.replaceState({}, '', url.toString());

    // clear input
    setInput('');
  }, [
    isStreaming,
    input,
    error,
    messages,
    setMessages,
    chatHistory,
    chatId,
    addNewChatMutate,
    selectedModelId,
    selectedVisibilityType,
    isReady,
    isError,
    append,
    setInput,
  ]);

  const placeholder = 'What would you like me to do?';

  // Use the artifacts context for toggling visibilitys
  const { isVisible: isArtVisible, toggleVisibility } = useArtifactVisibility();

  // Use developer mode context for debugger visibility
  const { isDeveloperMode } = useDeveloperMode();

  // Memoize the toggleVisibility function
  const memoizedToggleVisibility = useCallback(() => {
    toggleVisibility();
  }, [toggleVisibility]);

  if (messages.length === 0) {
    return (
      <IntroHero>
        <div className={cn('z-50 w-full max-w-2xl 2xl:max-w-4xl', className)}>
          <ChatInput
            variant="default"
            onStop={memoizedStop}
            value={input}
            isStreaming={isStreaming}
            isSubmitted={isSubmitted}
            isAttachment={isAttachment}
            onChange={memoizedHandleInputChange}
            onSubmit={handleSubmitMessage}
            isShowCallToUpdate={pathname === '/'}
            userProfile={userProfile}
            className="shadow-md transition-all duration-200 ease-out focus-within:shadow-lg hover:shadow-lg"
          >
            <ChatInputTextArea
              placeholder={placeholder}
              setInput={memoizedSetInput}
              status={status}
            />
            <ChatInputToolBar>
              <ModelSelector selectedModelId={selectedModelId} />
              {!isArtVisible && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={memoizedToggleVisibility}
                  className="ml-2"
                >
                  <AppWindow className="size-4" /> Open Browser
                </Button>
              )}
            </ChatInputToolBar>
          </ChatInput>
        </div>
      </IntroHero>
    );
  }

  return (
    <>
      <MessagesArea
        reload={memoizedReload}
        user_id={user_id}
        messages={messages}
        className={className}
        isStreaming={isStreaming}
        setMessages={setMessages}
        isSubmitted={isSubmitted}
      >
        <div className="mx-auto w-full max-w-2xl px-2 pb-2 2xl:max-w-4xl">
          {/* usage alert */}
          {usage && <ChatAlertBanner usage={usage} />}
          <ChatInput
            onStop={memoizedStop}
            value={input}
            isStreaming={isStreaming}
            isSubmitted={isSubmitted}
            isAttachment={isAttachment}
            onChange={memoizedHandleInputChange}
            onSubmit={handleSubmitMessage}
            userProfile={userProfile}
          >
            <ChatInputTextArea setInput={memoizedSetInput} status={status} />
            <ChatInputToolBar>
              <ModelSelector selectedModelId={selectedModelId} />
              {!isArtVisible && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={memoizedToggleVisibility}
                >
                  <AppWindow className="size-4" /> Open Browser
                </Button>
              )}
            </ChatInputToolBar>
          </ChatInput>
        </div>
        {/* Chat Debugger */}
        {isDeveloperMode && (
          <ChatDebugger
            data={data}
            error={error}
            chatId={chatId}
            status={status}
            messages={messages}
            usage={usage}
          />
        )}
      </MessagesArea>
    </>
  );
}
