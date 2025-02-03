import { Button } from '@llml/ui/components/ui/button';
import { cn } from '@llml/ui/lib/utils';
import type { Message } from 'ai';
import equal from 'fast-deep-equal';
import { ChevronDownIcon, ChevronUpIcon, SparklesIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { memo, useState } from 'react';
import { useStickToBottom } from 'use-stick-to-bottom';
import { BotMessage } from './__bot-message';

interface MessagesListProps {
  chatId: string;
  isLoading: boolean;
  messages: Array<Message>;
  //   setMessages: (
  //     messages: Message[] | ((messages: Message[]) => Message[]),
  //   ) => void;
  //   reload: (
  //     chatRequestOptions?: ChatRequestOptions,
  //   ) => Promise<string | null | undefined>;
  //   isReadonly: boolean;
  //   isBlockVisible: boolean;
}

export function PureMessagesList({ messages, isLoading }: MessagesListProps) {
  const [hiddenReasonings, setHiddenReasonings] = useState<
    Record<string, boolean>
  >({});

  const { scrollRef, contentRef, scrollToBottom, isAtBottom } =
    useStickToBottom();

  const toggleReasoning = (messageId: string) => {
    setHiddenReasonings((prev) => ({
      ...prev,
      [messageId]: !prev[messageId],
    }));
  };

  return (
    <div
      ref={scrollRef}
      style={{ overflow: 'scroll' }}
      className={cn(
        'flex w-full min-w-0 flex-1 flex-col gap-6',
        'relative overflow-y-scroll pt-4 pb-6',
        'scrollbar-thin scrollbar-track-transparent scrollbar-thumb-rounded-full scrollbar-track-rounded-full scrollbar-thumb-muted',
      )}
    >
      <div
        ref={contentRef}
        className="relative mx-auto flex w-full max-w-2xl flex-col gap-4 py-4 sm:px-4 2xl:max-w-3xl"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            data-role={message.role}
            className={`group relative px-3 py-2 text-base transition-all ${
              message.role === 'assistant'
                ? 'ml-1 self-start rounded-xl'
                : 'mr-1 self-end rounded-xl bg-gradient-to-br from-[#0a84ff] to-[#007AFF] text-white'
            }`}
          >
            {message.role === 'assistant' &&
              message.reasoning &&
              message.reasoning.trim() !== '' && (
                <div className="mb-2 rounded-xl p-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleReasoning(message.id)}
                    className="flex items-center gap-1.5 rounded-full px-3 py-1 font-medium text-xs transition-all"
                  >
                    {hiddenReasonings[message.id] ? (
                      <>
                        <ChevronDownIcon size={14} />
                        <span className="opacity-90">Show Reasoning</span>
                      </>
                    ) : (
                      <>
                        <ChevronUpIcon size={14} />
                        <span className="opacity-90">Hide Reasoning</span>
                      </>
                    )}
                  </Button>
                  {!hiddenReasonings[message.id] && (
                    <div className="mt-2 rounded-xl border p-3 text-muted-foreground transition-all duration-200">
                      <div className="text-xs leading-relaxed">
                        {message.reasoning}
                      </div>
                    </div>
                  )}
                </div>
              )}
            {message.role === 'assistant' ? (
              <div className="border">
                <BotMessage content={message.content} />
              </div>
            ) : (
              <div className="">{message.content}</div>
            )}
          </div>
        ))}
        {isLoading &&
          messages.length > 0 &&
          messages[messages.length - 1]?.role === 'user' && <ThinkingMessage />}
      </div>
    </div>
  );
}

export const MessagesList = memo(PureMessagesList, (prevProps, nextProps) => {
  // if (prevProps.isBlockVisible && nextProps.isBlockVisible) return true;

  if (prevProps.isLoading !== nextProps.isLoading) return false;
  if (prevProps.isLoading && nextProps.isLoading) return false;
  if (prevProps.messages.length !== nextProps.messages.length) return false;
  if (!equal(prevProps.messages, nextProps.messages)) return false;
  // if (!equal(prevProps.votes, nextProps.votes)) return false;

  return true;
});

export const ThinkingMessage = () => {
  const role = 'assistant';

  return (
    <motion.div
      className="group/message mx-auto w-full max-w-3xl px-4 "
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1, transition: { delay: 1 } }}
      data-role={role}
    >
      <div
        className={cn(
          'flex w-full gap-4 rounded-xl group-data-[role=user]/message:ml-auto group-data-[role=user]/message:w-fit group-data-[role=user]/message:max-w-2xl group-data-[role=user]/message:px-3 group-data-[role=user]/message:py-2',
          {
            'group-data-[role=user]/message:bg-muted': true,
          },
        )}
      >
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full ring-1 ring-border">
          <SparklesIcon size={14} />
        </div>

        <div className="flex w-full flex-col gap-2">
          <div className="flex flex-col gap-4 text-muted-foreground">
            Answering...
          </div>
        </div>
      </div>
    </motion.div>
  );
};
