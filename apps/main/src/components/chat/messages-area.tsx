import {
  ChatMessage,
  ChatMessageContent,
  chatMessageContentVariants,
  chatMessageVariants,
} from '@llml/ui/components/chat/chat-message';
import { ChatMessageArea } from '@llml/ui/components/chat/chat-message-area';
import { LoadingTextShimmer } from '@llml/ui/components/chat/loading-text-shimmer';
import { cn } from '@llml/ui/lib/utils';
import type { UIMessage } from 'ai';
import equal from 'fast-deep-equal';
import { memo } from 'react';

import type { ComponentPropsWithoutRef } from 'react';

interface MessagesAreaProps extends ComponentPropsWithoutRef<'div'> {
  messages: Array<UIMessage>;
  isStreaming?: boolean;
  isSubmitted?: boolean;
}

export const PureMessagesArea = ({
  children,
  messages,
  isStreaming,
  isSubmitted,
  className,
  ...props
}: MessagesAreaProps) => {
  return (
    <div className="flex h-full flex-1 flex-col overflow-y-auto" {...props}>
      <ChatMessageArea scrollButtonAlignment="center">
        <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8 2xl:max-w-4xl">
          {messages.map((message, index) => {
            if (message.role !== 'user') {
              const isLastAIMessage = index === messages.length - 1;
              const showLoading = isStreaming && isLastAIMessage;

              return (
                <ChatMessage key={message.id} id={message.id}>
                  {/* <ChatMessageAvatar isLoading={showLoading} /> */}
                  <ChatMessageContent
                    isStreaming={showLoading}
                    reasoning={message?.reasoning}
                    content={message.content}
                    messageRole={message.role}
                  />
                </ChatMessage>
              );
            }

            return (
              <ChatMessage
                key={message.id}
                id={message.id}
                variant="bubble"
                type="outgoing"
              >
                <ChatMessageContent
                  className="px-4 py-3"
                  content={message.content}
                  messageRole={message.role}
                />
              </ChatMessage>
            );
          })}
          {/* immediate default loading */}
          {isSubmitted && (
            <div className={cn(chatMessageVariants())}>
              <div className={cn(chatMessageContentVariants())} {...props}>
                <LoadingTextShimmer />
              </div>
            </div>
          )}
        </div>
      </ChatMessageArea>
      {children}
    </div>
  );
};

export const MessagesArea = memo(PureMessagesArea, (prevProps, nextProps) => {
  // Never prevent re-render if children change
  if (prevProps.children !== nextProps.children) return false;

  // Compare messages and loading state
  if (prevProps.isStreaming !== nextProps.isStreaming) return false;
  if (prevProps.isSubmitted !== nextProps.isSubmitted) return false;

  if (prevProps.messages.length !== nextProps.messages.length) return false;
  if (!equal(prevProps.messages, nextProps.messages)) return false;

  return true;
});
