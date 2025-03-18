import type { CrawlResult } from '@llml/api-types';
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

import type {
  BrowseErrorResponse,
  BrowsePostResponse,
  BrowseSuccessfulResponse,
} from '@/types/browse/types';
import type { MapPostResponse } from '@/types/map/types';
import type { ComponentPropsWithoutRef } from 'react';
import { BrowseResponse } from './browse-response';
import { MapResponse } from './map-response';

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
    <>
      <div
        className="relative z-50 flex h-full flex-1 flex-col overflow-y-auto"
        {...props}
      >
        <ChatMessageArea scrollButtonAlignment="right">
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
                  <ChatMessageContent
                    isStreaming={showLoading}
                    reasoning={reasoning}
                    content={message.content}
                    messageRole={message.role}
                  >
                    {message.parts?.map((part) => {
                      if (
                        part.type === 'tool-invocation' &&
                        part.toolInvocation.state === 'result'
                      ) {
                        if (!part.toolInvocation?.result) return null;

                        // Handle LLMLBrowseTool responses
                        if (part.toolInvocation.toolName === 'LLMLBrowseTool') {
                          const result = part.toolInvocation
                            .result as BrowsePostResponse;
                          if (!result) return null;

                          return (
                            <div
                              key={part.toolInvocation.toolCallId}
                              className="my-2 space-y-2"
                            >
                              <BrowseResponse response={result} />
                            </div>
                          );
                        }

                        // Handle LLMLMapTool responses
                        if (part.toolInvocation.toolName === 'LLMLMapTool') {
                          const result = part.toolInvocation
                            .result as MapPostResponse;
                          if (!result) return null;

                          return (
                            <div
                              key={part.toolInvocation.toolCallId}
                              className="my-2"
                            >
                              <MapResponse response={result} />
                            </div>
                          );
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
        </ChatMessageArea>
        {children}
      </div>
    </>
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
