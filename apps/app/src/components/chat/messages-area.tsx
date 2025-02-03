import {
  ChatMessage,
  ChatMessageAvatar,
  ChatMessageContent,
} from '@llml/ui/components/chat/chat-message';
import { ChatMessageArea } from '@llml/ui/components/chat/chat-message-area';
import type { Message } from 'ai';

import type { ComponentPropsWithoutRef } from 'react';

interface MessagesAreaProps extends ComponentPropsWithoutRef<'div'> {
  messages: Array<Message>;
}

export function MessagesArea({
  children,
  messages,
  className,
  ...props
}: MessagesAreaProps) {
  return (
    <div className="flex h-full flex-1 flex-col overflow-y-auto" {...props}>
      <ChatMessageArea scrollButtonAlignment="center">
        <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-8">
          {messages.map((message) => {
            if (message.role !== 'user') {
              return (
                <ChatMessage key={message.id} id={message.id}>
                  <ChatMessageAvatar />
                  <ChatMessageContent content={message.content} />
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
                <ChatMessageContent content={message.content} />
              </ChatMessage>
            );
          })}
        </div>
      </ChatMessageArea>
      {children}
    </div>
  );
}
