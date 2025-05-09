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
import { memo, useEffect, useMemo, useState } from 'react';

import { Loader } from '@llml/ui/components/chat/loader';
import { Markdown } from '@llml/ui/components/chat/markdown';
import { usePathname } from 'next/navigation';
import type { ComponentPropsWithoutRef } from 'react';
import { AnonymousWarning } from '../chat-alert-banner';
import { MessageActions } from './message-actions';

interface MessagesAreaProps extends ComponentPropsWithoutRef<'div'> {
  user_id?: string;
  isStreaming?: boolean;
  isSubmitted?: boolean;
  messages: Array<UIMessage>;
  reload: UseChatHelpers['reload'];
  status: UseChatHelpers['status'];
  setMessages: UseChatHelpers['setMessages'];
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
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [hasSentMessage, setHasSentMessage] = useState(false);

  const pathname = usePathname();

  const isDemoPages = useMemo(
    () =>
      pathname === '/chat/why-llml' ||
      pathname === '/chat/full-markdown-showcase',
    [pathname],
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

  useEffect(() => {
    setHasSentMessage(false);
  }, []);

  useEffect(() => {
    if (status === 'submitted') {
      setHasSentMessage(true);
    }
  }, [status]);

  const containerClassName = useMemo(
    () =>
      'relative z-50 flex h-full flex-1 flex-col overflow-y-auto overflow-x-hidden',
    [],
  );

  const markdownClassNames = useMemo(
    () =>
      'prose dark:prose-invert relative min-w-full whitespace-normal break-words rounded-lg bg-transparent p-0 text-foreground',
    [],
  );

  if (!messages || messages.length === 0) {
    return (
      !isStreaming && (
        <div className={cn(containerClassName)} {...props}>
          <ChatMessageArea scrollButtonAlignment="right">
            <div className="w-full text-center text-muted-foreground">
              There is no message to display
            </div>
          </ChatMessageArea>
          {children}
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
            const isLastUserMessage =
              index === messages.length - 2 &&
              messages[messages.length - 1]?.role !== 'user';

            const hasScrollAnchor =
              hasSentMessage &&
              index === messages.length - 1 &&
              message.role === 'assistant';

            // const reasoning = message?.parts?.find(
            //   (part) => part.type === 'reasoning',
            // )?.reasoning;

            // const isToolCall = message?.parts?.some(
            //   (part) => part.type === 'tool-invocation',
            // );

            return (
              <ChatMessage
                status={status}
                id={message.id}
                key={message.id}
                message={message}
                className={cn(
                  'flex-col gap-y-2',
                  message.role === 'user' && 'mr-0 items-end',
                  hasScrollAnchor && 'min-h-scroll-anchor',
                )}
                variant={message.role === 'assistant' ? 'default' : 'bubble'}
                type={message.role === 'assistant' ? 'incoming' : 'outgoing'}
              >
                <ChatMessageContent
                  className={cn(
                    isLastUserMessage &&
                      status === 'error' &&
                      'dark:!bg-destructive !text-destructive dark:!text-primary dark:shadow-outline',
                  )}
                  containerClassName={
                    message.role === 'assistant' ? 'w-full' : 'items-end'
                  }
                  experimental_attachments={message.experimental_attachments}
                >
                  {message.parts?.map((part, index) => {
                    const { type } = part;
                    const key = `message-${message.id}-part-${index}`;

                    // if (type === 'reasoning') {
                    //   return (
                    //     <MessageReasoning
                    //       key={key}
                    //       isLoading={isLoading}
                    //       reasoning={part.reasoning}
                    //     />
                    //   );
                    // }

                    if (type === 'text') {
                      if (mode === 'view') {
                        return (
                          <div
                            key={key}
                            className="flex flex-row items-start gap-2"
                          >
                            {/* {message.role === 'user' && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    data-testid="message-edit-button"
                                    className="h-fit rounded-full px-2 text-muted-foreground opacity-0 group-hover/message:opacity-100"
                                    onClick={() => {
                                      setMode('edit');
                                    }}
                                  >
                                    <SquarePen />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Edit message</TooltipContent>
                              </Tooltip>
                            )} */}

                            {part.text && message.role !== 'user' ? (
                              <Markdown className={markdownClassNames}>
                                {part.text}
                              </Markdown>
                            ) : (
                              <div className="text-balance 4xl:text-lg text-base">
                                {part.text}
                              </div>
                            )}
                          </div>
                        );
                      }

                      // if (mode === 'edit') {
                      //   return (
                      //     <div
                      //       key={key}
                      //       className="flex flex-row gap-2 items-start"
                      //     >
                      //       <div className="size-8" />

                      //       <MessageEditor
                      //         key={message.id}
                      //         message={message}
                      //         setMode={setMode}
                      //         setMessages={setMessages}
                      //         reload={reload}
                      //       />
                      //     </div>
                      //   );
                      // }
                    }

                    // if (type === 'tool-invocation') {
                    //   const { toolInvocation } = part;
                    //   const { toolName, toolCallId, state } = toolInvocation;

                    //   if (state === 'call') {
                    //     const { args } = toolInvocation;

                    //     return (
                    //       <div
                    //         key={toolCallId}
                    //         className={cx({
                    //           skeleton: ['getWeather'].includes(toolName),
                    //         })}
                    //       >
                    //         {toolName === 'getWeather' ? (
                    //           <Weather />
                    //         ) : toolName === 'createDocument' ? (
                    //           <DocumentPreview
                    //             isReadonly={isReadonly}
                    //             args={args}
                    //           />
                    //         ) : toolName === 'updateDocument' ? (
                    //           <DocumentToolCall
                    //             type="update"
                    //             args={args}
                    //             isReadonly={isReadonly}
                    //           />
                    //         ) : toolName === 'requestSuggestions' ? (
                    //           <DocumentToolCall
                    //             type="request-suggestions"
                    //             args={args}
                    //             isReadonly={isReadonly}
                    //           />
                    //         ) : null}
                    //       </div>
                    //     );
                    //   }

                    //   if (state === 'result') {
                    //     const { result } = toolInvocation;

                    //     return (
                    //       <div key={toolCallId}>
                    //         {toolName === 'getWeather' ? (
                    //           <Weather weatherAtLocation={result} />
                    //         ) : toolName === 'createDocument' ? (
                    //           <DocumentPreview
                    //             isReadonly={isReadonly}
                    //             result={result}
                    //           />
                    //         ) : toolName === 'updateDocument' ? (
                    //           <DocumentToolResult
                    //             type="update"
                    //             result={result}
                    //             isReadonly={isReadonly}
                    //           />
                    //         ) : toolName === 'requestSuggestions' ? (
                    //           <DocumentToolResult
                    //             type="request-suggestions"
                    //             result={result}
                    //             isReadonly={isReadonly}
                    //           />
                    //         ) : (
                    //           <pre>{JSON.stringify(result, null, 2)}</pre>
                    //         )}
                    //       </div>
                    //     );
                    //   }
                    // }
                  })}
                </ChatMessageContent>
                <MessageActions
                  reload={reload}
                  message={message}
                  setMessages={setMessages}
                />
              </ChatMessage>
            );
          })}

          {/* Loading Indicator */}
          {showLoadingIndicator && (
            <div
              className={cn(
                loaderClassNames.message,
                hasSentMessage && 'min-h-scroll-anchor pt-3',
              )}
            >
              <div className={cn(loaderClassNames.content)} {...props}>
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

  if (prevProps.status !== nextProps.status) return false;

  if (prevProps.user_id !== nextProps.user_id) return false;

  if (prevProps.isStreaming !== nextProps.isStreaming) return false;
  if (prevProps.isSubmitted !== nextProps.isSubmitted) return false;

  if (prevProps.messages.length !== nextProps.messages.length) return false;

  if (!equal(prevProps.messages, nextProps.messages)) return false;

  return true;
});
