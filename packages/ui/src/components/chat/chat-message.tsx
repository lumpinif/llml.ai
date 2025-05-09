import type { UseChatHelpers } from '@ai-sdk/react';
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogImage,
  MorphingDialogTrigger,
} from '@llml/ui/components/motion-primitives/morphing-dialog';
import { cn } from '@llml/ui/lib/utils';
import type { Attachment, UIMessage } from 'ai';
import { type VariantProps, cva } from 'class-variance-authority';
import { SparklesIcon, UserIcon } from 'lucide-react';
import React, { type ReactNode, memo, useMemo } from 'react';

export const chatMessageVariants = cva('group/message flex gap-4 w-full', {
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
  message: UIMessage;
  status: UseChatHelpers['status'];
}

const ChatMessageContext = React.createContext<MessageContextValue | null>(
  null,
);

export const useChatMessage = () => {
  const context = React.useContext(ChatMessageContext);
  return context;
};

// Root component
interface ChatMessageProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chatMessageVariants> {
  id: string;
  message: UIMessage;
  status: UseChatHelpers['status'];
  children?: React.ReactNode;
}

const ChatMessage = memo(
  React.forwardRef<HTMLDivElement, ChatMessageProps>(
    (
      {
        id,
        status,
        message,
        children,
        className,
        type = 'incoming',
        variant = 'default',
        ...props
      },
      ref,
    ) => {
      return (
        <ChatMessageContext.Provider
          value={{ variant, type, id, status, message }}
        >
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

export const chatMessageContentVariants = cva('flex flex-col gap-2', {
  variants: {
    variant: {
      default: '',
      bubble: 'rounded-xl px-3 py-1.5',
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
});

interface ChatMessageContentProps extends React.HTMLAttributes<HTMLDivElement> {
  containerClassName?: string;
  experimental_attachments?: UIMessage['experimental_attachments'];
}

const ChatMessageContent = memo(
  React.forwardRef<HTMLDivElement, ChatMessageContentProps>(
    (
      {
        children,
        className,
        containerClassName,
        experimental_attachments,
        ...props
      },
      ref,
    ) => {
      const context = useChatMessage();
      const variant = context?.variant ?? 'default';
      const type = context?.type ?? 'incoming';

      const contentVariantClassNames = useMemo(
        () => chatMessageContentVariants({ variant, type, className }),
        [variant, type, className],
      );

      return (
        <div
          className={cn(
            'flex flex-col gap-y-2',
            containerClassName,
            context?.message.role === 'assistant' ? 'w-full' : 'items-end',
          )}
        >
          {/* Attachments */}
          {experimental_attachments &&
            experimental_attachments.length > 0 &&
            experimental_attachments.map((attachment, index) => (
              <MessageAttachment
                url={attachment.url}
                name={attachment.name}
                key={`${attachment.name}-${index}`}
                contentType={attachment.contentType}
              />
            ))}

          <div ref={ref} className={contentVariantClassNames} {...props}>
            {children}
          </div>
        </div>
      );
    },
  ),
  (prevProps, nextProps) => {
    return (
      prevProps.className === nextProps.className &&
      prevProps.children === nextProps.children &&
      prevProps.experimental_attachments === nextProps.experimental_attachments
    );
  },
);
ChatMessageContent.displayName = 'ChatMessageContent';

const MessageAttachment = memo(
  ({ name, url, contentType }: Attachment) => {
    const isImageAttachment = contentType?.startsWith('image');
    const isTextAttachment = contentType?.startsWith('text');

    const getTextFromDataUrl = (dataUrl: string) => {
      const base64 = dataUrl.split(',')[1];
      return base64;
    };

    return (
      <div className="flex flex-row gap-2">
        {isImageAttachment ? (
          <MorphingDialog
            transition={{
              mass: 0.3,
              damping: 18,
              type: 'spring',
              stiffness: 280,
            }}
          >
            <MorphingDialogTrigger className="z-10">
              <img
                className="mb-1 w-40 rounded-md"
                key={name}
                src={url}
                alt={name}
              />
            </MorphingDialogTrigger>
            <MorphingDialogContainer>
              <MorphingDialogContent className="relative rounded-lg">
                <MorphingDialogImage
                  src={url}
                  alt={name || ''}
                  className="max-h-[90vh] max-w-[90vw] object-contain"
                />
              </MorphingDialogContent>
              <MorphingDialogClose className="text-primary" />
            </MorphingDialogContainer>
          </MorphingDialog>
        ) : isTextAttachment ? (
          <div className="mb-3 h-24 w-40 overflow-hidden rounded-md border p-2 text-primary text-xs">
            {getTextFromDataUrl(url)}
          </div>
        ) : null}
      </div>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.name === nextProps.name &&
      prevProps.url === nextProps.url &&
      prevProps.contentType === nextProps.contentType
    );
  },
);

MessageAttachment.displayName = 'MessageAttachment';

export { ChatMessage, ChatMessageAvatar, ChatMessageContent };
