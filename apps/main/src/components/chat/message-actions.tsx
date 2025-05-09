import { deleteTrailingMessages } from '@/actions/ai';
import type { UseChatHelpers } from '@ai-sdk/react';
import {
  ChatMessageAction,
  ChatMessageActions,
} from '@llml/ui/components/chat/chat-message-actions';
import { Button } from '@llml/ui/components/ui/button';
import { useCopyToClipboard } from '@llml/ui/hooks/use-copy-to-clipboard';
import { cn } from '@llml/ui/lib/utils';
import type { UIMessage } from 'ai';
import equal from 'fast-deep-equal';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { memo } from 'react';

interface MessageActionsProps {
  message: UIMessage;
  isLoading?: boolean;
  reload: UseChatHelpers['reload'];
  setMessages: UseChatHelpers['setMessages'];
}

export function PureMessageActions({
  reload,
  message,
  isLoading,
  setMessages,
}: MessageActionsProps) {
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  if (isLoading) return null;

  const content = message.parts
    ?.map((part) => (part.type === 'text' ? part.text : ''))
    .join('');

  if (!content) return null;
  if (message.role === 'user') return null;

  const handleRetry = async () => {
    setMessages((messages) => {
      const index = messages.findIndex((m) => m.id === message.id);
      if (index !== -1) {
        return [...messages.slice(0, index)];
      }
      return messages;
    });
    await deleteTrailingMessages({ message_id: message.id });
    reload();
  };

  return (
    <ChatMessageActions
      className={cn(
        '-ml-1 w-fit opacity-0 transition-all duration-400 ease-in group-hover/message:opacity-100',
        isCopied && 'opacity-100',
      )}
    >
      <ChatMessageAction tooltip="Copy to clipboard">
        <Button
          variant="ghost"
          size="icon"
          className="size-8 rounded-full"
          onClick={() => copyToClipboard(content)}
        >
          {isCopied ? (
            <Check className="size-4 text-green-500" />
          ) : (
            <Copy className="size-4" />
          )}
        </Button>
      </ChatMessageAction>
      <ChatMessageAction tooltip="Retry">
        <Button
          size="icon"
          variant="ghost"
          className="size-8 rounded-full transition-all duration-200 ease-out hover:rotate-45"
          onClick={() => handleRetry()}
        >
          <RefreshCw className="size-4" />
        </Button>
      </ChatMessageAction>
      {/* <ChatMessageAction tooltip="Good response">
        <Button
          variant="ghost"
          size="icon"
          className="hover:-rotate-12 h-8 w-8 rounded-full transition-all duration-200 ease-out"
          onClick={() => copyToClipboard(content)}
        >
          <ThumbsUp className="size-4" />
        </Button>
      </ChatMessageAction>
      <ChatMessageAction tooltip="Bad response">
        <Button
          variant="ghost"
          size="icon"
          className="hover:-rotate-12 h-8 w-8 rounded-full transition-all duration-200 ease-out"
          onClick={() => copyToClipboard(content)}
        >
          <ThumbsDown className="size-4" />
        </Button>
      </ChatMessageAction> */}
    </ChatMessageActions>
  );
}

export const MessageActions = memo(
  PureMessageActions,
  (prevProps, nextProps) => {
    if (prevProps.isLoading !== nextProps.isLoading) return false;
    if (prevProps.message.id !== nextProps.message.id) return false;
    if (!equal(prevProps.message.parts, nextProps.message.parts)) return false;

    return true;
  },
);
