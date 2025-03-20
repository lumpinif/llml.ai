import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { MarkdownContent } from '@llml/ui/components/chat/markdown-content';
import { cn } from '@llml/ui/lib/utils';
import type { UIMessage } from 'ai';
import { type VariantProps, cva } from 'class-variance-authority';
import {
  Check,
  Copy,
  RefreshCw,
  SparklesIcon,
  ThumbsDown,
  ThumbsUp,
  UserIcon,
} from 'lucide-react';
import React, { type ReactNode, memo } from 'react';
import { Button } from '../ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { LoadingTextShimmer } from './loading-text-shimmer';
import { ReasoningMessage } from './reasoning-message';

export const chatMessageVariants = cva('flex gap-4 w-full', {
  variants: {
    variant: {
      default: '',
      bubble: '',
      full: 'p-5',
    },
    type: {
      incoming: 'justify-start mr-auto',
      outgoing: 'justify-end ml-auto',
    },
  },
  compoundVariants: [
    {
      variant: 'full',
      type: 'outgoing',
      className: 'bg-muted',
    },
    {
      variant: 'full',
      type: 'incoming',
      className: 'bg-background',
    },
  ],
  defaultVariants: {
    variant: 'default',
    type: 'incoming',
  },
});

interface MessageContextValue extends VariantProps<typeof chatMessageVariants> {
  id: string;
  messageRole?: UIMessage['role'];
}

const ChatMessageContext = React.createContext<MessageContextValue | null>(
  null,
);

const useChatMessage = () => {
  const context = React.useContext(ChatMessageContext);
  return context;
};

// Root component
interface ChatMessageProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chatMessageVariants> {
  children?: React.ReactNode;
  id: string;
  messageRole?: UIMessage['role'];
}

const ChatMessage = memo(
  React.forwardRef<HTMLDivElement, ChatMessageProps>(
    (
      {
        className,
        variant = 'default',
        type = 'incoming',
        id,
        children,
        messageRole,
        content,
        ...props
      },
      ref,
    ) => {
      const emptyContent = content?.length === 0;

      if (emptyContent) {
        return (
          <ChatMessageContext.Provider
            value={{ variant, type, id, messageRole }}
          >
            {children}
          </ChatMessageContext.Provider>
        );
      }

      return (
        <ChatMessageContext.Provider value={{ variant, type, id, messageRole }}>
          <div
            ref={ref}
            className={cn(chatMessageVariants({ variant, type, className }))}
            {...props}
          >
            {children}
          </div>
        </ChatMessageContext.Provider>
      );
    },
  ),
);
ChatMessage.displayName = 'ChatMessage';

// Avatar component

const chatMessageAvatarVariants = cva(
  'w-8 h-8 flex items-center rounded-full justify-center ring-1 shrink-0 bg-transparent overflow-hidden',
  {
    variants: {
      type: {
        incoming: 'ring-border',
        outgoing: 'ring-muted-foreground/30',
      },
    },
    defaultVariants: {
      type: 'incoming',
    },
  },
);

interface ChatMessageAvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  imageSrc?: string;
  icon?: ReactNode;
  isLoading?: boolean;
}

const ChatMessageAvatar = React.forwardRef<
  HTMLDivElement,
  ChatMessageAvatarProps
>(({ className, icon: iconProps, imageSrc, isLoading, ...props }, ref) => {
  const context = useChatMessage();
  const type = context?.type ?? 'incoming';
  const icon =
    iconProps ?? (type === 'incoming' ? <SparklesIcon /> : <UserIcon />);
  return (
    <div
      ref={ref}
      className={cn(
        chatMessageAvatarVariants({ type, className }),
        isLoading && 'animate-pulse',
      )}
      {...props}
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt="Avatar"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="translate-y-px [&_svg]:size-4 [&_svg]:shrink-0">
          {icon}
        </div>
      )}
    </div>
  );
});
ChatMessageAvatar.displayName = 'ChatMessageAvatar';

// Content component

export const chatMessageContentVariants = cva(
  'group/content flex flex-col gap-2',
  {
    variants: {
      variant: {
        default: 'p-1',
        bubble: 'rounded-xl px-3 py-2',
        full: '',
      },
      type: {
        incoming: '',
        outgoing: '',
      },
    },
    compoundVariants: [
      {
        variant: 'bubble',
        type: 'incoming',
        className: 'bg-secondary text-secondary-foreground',
      },
      {
        variant: 'bubble',
        type: 'outgoing',
        className: 'bg-muted text-primary',
      },
    ],
    defaultVariants: {
      variant: 'default',
      type: 'incoming',
    },
  },
);

interface ChatMessageContentProps extends React.HTMLAttributes<HTMLDivElement> {
  id?: string;
  content: string;
  reasoning?: string;
  isStreaming?: boolean;
}

const ChatMessageContent = memo(
  React.forwardRef<HTMLDivElement, ChatMessageContentProps>(
    (
      {
        className,
        content,
        reasoning,
        isStreaming,
        id: idProp,
        children,
        ...props
      },
      ref,
    ) => {
      const context = useChatMessage();
      const { isCopied, copyToClipboard } = useCopyToClipboard();

      const variant = context?.variant ?? 'default';
      const type = context?.type ?? 'incoming';
      const id = idProp ?? context?.id ?? '';
      const messageRole = context?.messageRole ?? 'assistant';
      const emptyContent = content?.length === 0;

      if (emptyContent) return children;

      return (
        <>
          <div
            ref={ref}
            className={cn(
              chatMessageContentVariants({ variant, type, className }),
            )}
            {...props}
          >
            {isStreaming && content.length === 0 && !reasoning && (
              <LoadingTextShimmer />
            )}
            {reasoning && reasoning.length > 0 && (
              <ReasoningMessage id={id} reasoning={reasoning} />
            )}
            {children}
            {content.length > 0 && messageRole !== 'user' ? (
              <MarkdownContent id={id} content={content} />
            ) : messageRole === 'user' ? (
              <div id={id} className="text-balance 4xl:text-lg text-base">
                {content}
              </div>
            ) : (
              <MarkdownContent id={id} content={content} />
            )}
            {messageRole !== 'user' && (
              <ChatMessageActions
                className={cn(
                  '-ml-2 mt-2 w-fit opacity-0 transition-all duration-200 ease-out group-hover/content:opacity-100',
                  isCopied && 'opacity-100',
                )}
              >
                <ChatMessageAction tooltip="Copy to clipboard">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full"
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
                    className="h-8 w-8 rounded-full transition-all duration-200 ease-out hover:rotate-45"
                    onClick={() => copyToClipboard(content)}
                  >
                    <RefreshCw className="size-4" />
                  </Button>
                </ChatMessageAction>
                <ChatMessageAction tooltip="Good response">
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
                </ChatMessageAction>
              </ChatMessageActions>
            )}
          </div>
        </>
      );
    },
  ),
);
ChatMessageContent.displayName = 'ChatMessageContent';

export type ChatMessageActionsProps = {
  children: React.ReactNode;
  className?: string;
} & React.HTMLProps<HTMLDivElement>;

const ChatMessageActions = ({
  children,
  className,
  ...props
}: ChatMessageActionsProps) => (
  <div
    className={cn('flex items-center text-muted-foreground', className)}
    {...props}
  >
    {children}
  </div>
);

ChatMessageActions.displayName = 'ChatMessageActions';

export type ChatMessageActionProps = {
  className?: string;
  tooltip: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
} & React.ComponentProps<typeof Tooltip>;

const ChatMessageAction = ({
  tooltip,
  children,
  className,
  side = 'bottom',
  ...props
}: ChatMessageActionProps) => {
  return (
    <Tooltip {...props}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side} className={className}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
};

ChatMessageAction.displayName = 'ChatMessageAction';

export {
  ChatMessage,
  ChatMessageAction,
  ChatMessageActions,
  ChatMessageAvatar,
  ChatMessageContent,
};
