import type { UseChatHelpers } from '@ai-sdk/react';
import {
  ChatMessage,
  ChatMessageContent,
  chatMessageContentVariants,
  chatMessageVariants,
} from '@llml/ui/components/chat/chat-message';
import { ChatMessageArea } from '@llml/ui/components/chat/chat-message-area';
import { cn } from '@llml/ui/lib/utils';
import type { UIMessage } from 'ai';
import equal from 'fast-deep-equal';
import { memo, useMemo } from 'react';

import { Loader } from '@llml/ui/components/chat/loader';
import { usePathname } from 'next/navigation';
import type { ComponentPropsWithoutRef } from 'react';
import { AnonymousWarning } from './chat-alert-banner';
import { MessageActions } from './message-actions';

interface MessagesAreaProps extends ComponentPropsWithoutRef<'div'> {
  messages: Array<UIMessage>;
  isStreaming?: boolean;
  isSubmitted?: boolean;
  reload: UseChatHelpers['reload'];
  setMessages: UseChatHelpers['setMessages'];
  user_id?: string;
}

export const PureMessagesArea = ({
  children,
  messages,
  isStreaming,
  isSubmitted,
  className,
  reload,
  setMessages,
  user_id,
  ...props
}: MessagesAreaProps) => {
  const pathname = usePathname();

  const isDemoPages = useMemo(
    () =>
      pathname === '/chat/why-llml' ||
      pathname === '/chat/full-markdown-showcase',
    [pathname],
  );

  const containerClassName = useMemo(
    () =>
      'relative z-50 flex h-full flex-1 flex-col overflow-y-auto overflow-x-hidden',
    [],
  );

  const showLoadingIndicator = useMemo(() => {
    return (
      isSubmitted &&
      ((messages.length === 1 && messages[0]?.role === 'user') ||
        messages.filter((m) => m.role !== 'user').at(-1))
    );
  }, [isSubmitted, messages]);

  const loaderClassNames = useMemo(() => {
    return {
      message: chatMessageVariants(),
      content: chatMessageContentVariants(),
    };
  }, []);

  return (
    <>
      <div className={containerClassName} {...props}>
        <ChatMessageArea scrollButtonAlignment="right">
          {!user_id && (
            <AnonymousWarning
              isAuthenticated={!!user_id}
              isDemoPage={isDemoPages}
            />
          )}
          {messages.map((message, index) => {
            if (message.role !== 'user') {
              const isLastAIMessage = index === messages.length - 1;
              const showLoading = isStreaming && isLastAIMessage;
              const reasoning = message?.parts?.find(
                (part) => part.type === 'reasoning',
              )?.reasoning;
              const isToolCall = message?.parts?.some(
                (part) => part.type === 'tool-invocation',
              );
              return (
                <ChatMessage
                  key={message.id}
                  id={message.id}
                  content={message.content}
                  messageRole={message.role}
                  className="flex-col gap-y-2"
                >
                  <ChatMessageContent
                    reasoning={reasoning}
                    isStreaming={showLoading}
                    content={message.content}
                    className={cn(
                      'w-full',
                      isStreaming && isLastAIMessage
                        ? 'min-h-scroll-anchor'
                        : '',
                    )}
                  >
                    {message.parts?.map((part) => {
                      if (
                        part.type === 'tool-invocation' &&
                        part.toolInvocation.state === 'result'
                      ) {
                        if (!part.toolInvocation?.result) return null;

                        if (part.toolInvocation.toolName === 'LLMLLinksTool') {
                          const result = part.toolInvocation.result;
                          if (!result) return null;

                          // return (
                          //   <div
                          //     key={part.toolInvocation.toolCallId}
                          //     className="my-2"
                          //   >
                          //     {/* <MapResponse response={result} /> */}
                          //     Links response result : {JSON.stringify(result)}
                          //   </div>
                          // );
                        }
                      }
                      return null;
                    })}
                    {!isStreaming &&
                      !isToolCall &&
                      message.content.length === 0 && (
                        <div className="select-none text-muted-foreground">
                          Something went wrong, please try again later or switch
                          a model.
                        </div>
                      )}
                  </ChatMessageContent>
                  <MessageActions
                    reload={reload}
                    message={message}
                    isLoading={showLoading}
                    content={message.content}
                    messageRole={message.role}
                    setMessages={setMessages}
                  />
                </ChatMessage>
              );
            }

            // const isLastUserMessage =
            //   index === messages.length - 1 ||
            //   (index === messages.length - 2 &&
            //     messages[messages.length - 1]?.role !== 'user');

            // const applyScrollAnchor = isLastUserMessage && isSubmitted;

            return (
              <ChatMessage
                key={message.id}
                id={message.id}
                variant="bubble"
                type="outgoing"
                messageRole={message.role}
              >
                <ChatMessageContent
                  className={cn('h-fit px-4 py-3')}
                  content={message.content}
                />
              </ChatMessage>
            );
          })}
          {showLoadingIndicator && (
            <div className={cn(loaderClassNames.message)}>
              <div
                className={cn(loaderClassNames.content, 'min-h-scroll-anchor')}
                {...props}
              >
                <Loader size="lg" variant="typing" />
              </div>
            </div>
          )}
        </ChatMessageArea>
        {children}
      </div>
    </>
  );
};

export const MessagesArea = memo(PureMessagesArea, (prevProps, nextProps) => {
  if (prevProps.children !== nextProps.children) return false;

  if (prevProps.user_id !== nextProps.user_id) return false;

  if (prevProps.isStreaming !== nextProps.isStreaming) return false;
  if (prevProps.isSubmitted !== nextProps.isSubmitted) return false;

  if (prevProps.messages.length !== nextProps.messages.length) return false;

  if (!equal(prevProps.messages, nextProps.messages)) return false;

  return true;
});
