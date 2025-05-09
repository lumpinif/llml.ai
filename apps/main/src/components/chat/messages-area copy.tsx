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
import { memo, useMemo, useRef } from 'react';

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
  status: UseChatHelpers['status'];
}

export const PureMessagesArea = ({
  status,
  user_id,
  children,
  messages,
  className,
  isStreaming,
  isSubmitted,
  reload,
  setMessages,
  ...props
}: MessagesAreaProps) => {
  const initialMessageCount = useRef(messages.length);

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

  if (!messages || messages.length === 0) {
    return (
      !isStreaming && (
        <div className="select-none text-muted-foreground">
          There are no messages to display.
        </div>
      )
    );
  }

  return (
    <>
      <div className={containerClassName} {...props}>
        <ChatMessageArea scrollButtonAlignment="right">
          {/* Anonymous Warning banner */}
          {!user_id && (
            <AnonymousWarning
              isAuthenticated={!!user_id}
              isDemoPage={isDemoPages}
            />
          )}

          {/* Messages */}
          {messages.map((message, index) => {
            const isLast =
              index === messages.length - 1 && status !== 'submitted';
            const hasScrollAnchor =
              isLast && messages.length > initialMessageCount.current;

            const isLastUserMessage =
              index === messages.length - 1 ||
              (index === messages.length - 2 &&
                messages[messages.length - 1]?.role !== 'user');

            if (message.role !== 'user') {
              const reasoning = message?.parts?.find(
                (part) => part.type === 'reasoning',
              )?.reasoning;

              const isToolCall = message?.parts?.some(
                (part) => part.type === 'tool-invocation',
              );

              return (
                <ChatMessage
                  status={status}
                  id={message.id}
                  key={message.id}
                  message={message}
                  messageRole={message.role}
                  className="flex-col gap-y-2"
                >
                  <ChatMessageContent
                    reasoning={reasoning}
                    className={cn('w-full')}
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
                  </ChatMessageContent>
                  <MessageActions
                    reload={reload}
                    message={message}
                    messageRole={message.role}
                    setMessages={setMessages}
                  />
                </ChatMessage>
              );
            }

            return (
              <ChatMessage
                status={status}
                id={message.id}
                key={message.id}
                type="outgoing"
                variant="bubble"
                message={message}
                messageRole={message.role}
              >
                <ChatMessageContent
                  className={cn(
                    'h-fit px-4 py-2',
                    isLastUserMessage &&
                      status === 'error' &&
                      'dark:!bg-destructive !text-destructive dark:!text-primary dark:shadow-outline',
                  )}
                  content={message.content}
                />
              </ChatMessage>
            );
          })}

          {/* Loading Indicator */}
          {showLoadingIndicator && (
            <div className={cn(loaderClassNames.message)}>
              <div className={cn(loaderClassNames.content)} {...props}>
                <Loader size="lg" variant="typing" />
              </div>
            </div>
          )}

          <div className={'md:min-h-scroll-anchor'} />
        </ChatMessageArea>
        {children}
      </div>
    </>
  );
};

export const MessagesArea = memo(PureMessagesArea, (prevProps, nextProps) => {
  if (prevProps.children !== nextProps.children) return false;

  if (prevProps.status !== nextProps.status) return false;

  if (prevProps.user_id !== nextProps.user_id) return false;

  if (prevProps.isStreaming !== nextProps.isStreaming) return false;
  if (prevProps.isSubmitted !== nextProps.isSubmitted) return false;

  if (prevProps.messages.length !== nextProps.messages.length) return false;

  if (!equal(prevProps.messages, nextProps.messages)) return false;

  return true;
});
