import type { CrawlResult } from '@llml/api-types';
import {
  ChatMessage,
  ChatMessageContent,
  chatMessageContentVariants,
  chatMessageVariants,
} from '@llml/ui/components/chat/chat-message';
import { ChatMessageArea } from '@llml/ui/components/chat/chat-message-area';
import { LoadingTextShimmer } from '@llml/ui/components/chat/loading-text-shimmer';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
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
                >
                  {/* <ChatMessageAvatar isLoading={showLoading} /> */}
                  <ChatMessageContent
                    isStreaming={showLoading}
                    reasoning={reasoning}
                    content={message.content}
                    messageRole={message.role}
                  >
                    {message.parts.map((part) => {
                      if (
                        part.type === 'tool-invocation' &&
                        part.toolInvocation.state === 'result'
                      ) {
                        if (!part.toolInvocation?.result) return null;

                        if (part.toolInvocation.toolName === 'LLMLCrawlTool') {
                          const result: CrawlResult =
                            part.toolInvocation.result?.result ?? null;

                          if (
                            !result ||
                            !result?.url ||
                            !result?.completedTimestamp
                          )
                            return null;

                          return (
                            <Card
                              key={part.toolInvocation.toolCallId}
                              className="max-w-md border bg-background-subtle"
                            >
                              {/* {JSON.stringify(
                                                        part.toolInvocation.state === 'result'
                                                          ? part.toolInvocation.result.result.content
                                                          : part.toolInvocation,
                                                        null,
                                                        2,
                                                      )} */}
                              <CardHeader>
                                <CardTitle>
                                  {' '}
                                  <a
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xl underline-offset-4 transition-all duration-200 ease-out hover:underline hover:opacity-80"
                                    href={result.url}
                                  >
                                    {result.url}
                                  </a>
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                {result?.metadata?.title}
                                <CardDescription>
                                  {result?.metadata?.description}
                                </CardDescription>
                              </CardContent>
                              <CardFooter>
                                <div className="text-muted-foreground">
                                  crawled at{' '}
                                  {new Date(
                                    result.completedTimestamp,
                                  ).toLocaleString()}
                                </div>
                              </CardFooter>
                            </Card>
                          );
                        }
                      }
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
