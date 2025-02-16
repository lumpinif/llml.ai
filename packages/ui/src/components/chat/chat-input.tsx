'use client';

import { Button } from '@llml/ui/components/ui/button';
import { Textarea } from '@llml/ui/components/ui/textarea';
import { useTextareaResize } from '@llml/ui/hooks/use-textarea-resize';
import { cn } from '@llml/ui/lib/utils';
import { ArrowUpIcon } from 'lucide-react';
import type React from 'react';
import { createContext, useContext } from 'react';

interface ChatInputContextValue {
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  onSubmit?: () => void;
  isStreaming?: boolean;
  onStop?: () => void;
  variant?: 'default' | 'unstyled';
  rows?: number;
}

const ChatInputContext = createContext<ChatInputContextValue>({});

interface ChatInputProps extends Omit<ChatInputContextValue, 'variant'> {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'unstyled';
  rows?: number;
}

function ChatInput({
  children,
  className,
  variant = 'default',
  value,
  onChange,
  onSubmit,
  isStreaming,
  onStop,
  rows = 1,
}: ChatInputProps) {
  const contextValue: ChatInputContextValue = {
    value,
    onChange,
    onSubmit,
    isStreaming,
    onStop,
    variant,
    rows,
  };

  return (
    <ChatInputContext.Provider value={contextValue}>
      <div
        className={cn(
          variant === 'default' &&
            'flex w-full flex-col items-end rounded-2xl border border-input bg-background-subtle p-2 focus-within:outline-none focus-within:ring-1 focus-within:ring-ring/30',
          variant === 'unstyled' && 'flex w-full items-start gap-2',
          className,
        )}
      >
        {children}
      </div>
    </ChatInputContext.Provider>
  );
}

ChatInput.displayName = 'ChatInput';

interface ChatInputTextAreaProps extends React.ComponentProps<typeof Textarea> {
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  onSubmit?: () => void;
  variant?: 'default' | 'unstyled';
}

function ChatInputTextArea({
  onSubmit: onSubmitProp,
  value: valueProp,
  onChange: onChangeProp,
  className,
  variant: variantProp,
  placeholder = 'Enter a message...',
  ...props
}: ChatInputTextAreaProps) {
  const context = useContext(ChatInputContext);
  const value = valueProp ?? context.value ?? '';
  const onChange = onChangeProp ?? context.onChange;
  const onSubmit = onSubmitProp ?? context.onSubmit;
  const rows = context.rows ?? 1;

  // Convert parent variant to textarea variant unless explicitly overridden
  const variant =
    variantProp ?? (context.variant === 'default' ? 'unstyled' : 'default');

  const textareaRef = useTextareaResize(value, rows);
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!onSubmit) {
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      if (typeof value !== 'string' || value.trim().length === 0) {
        return;
      }
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <Textarea
      // autoFocus={true}
      ref={textareaRef}
      rows={rows}
      value={value}
      onChange={onChange}
      onKeyDown={handleKeyDown}
      className={cn(
        'max-h-[450px] min-h-10 resize-none overflow-x-hidden max-md:min-h-16',
        variant === 'unstyled' &&
          'border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0',
        className,
      )}
      placeholder={placeholder}
      {...props}
    />
  );
}

ChatInputTextArea.displayName = 'ChatInputTextArea';

interface ChatInputSubmitProps extends React.ComponentProps<typeof Button> {
  onSubmit?: () => void;
  loading?: boolean;
  onStop?: () => void;
  children?: React.ReactNode;
}

function ChatInputSubmit({
  onSubmit: onSubmitProp,
  loading: loadingProp,
  onStop: onStopProp,
  className,
  children,
  ...props
}: ChatInputSubmitProps) {
  const context = useContext(ChatInputContext);
  const isStreaming = loadingProp ?? context.isStreaming;
  const onStop = onStopProp ?? context.onStop;
  const onSubmit = onSubmitProp ?? context.onSubmit;

  if (isStreaming && onStop) {
    return (
      <Button
        onClick={onStop}
        className={cn(
          'h-fit shrink-0 rounded-full border p-1.5 dark:border-zinc-600',
          className,
        )}
        {...props}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-label="Stop"
        >
          <title>Stop</title>
          <rect x="6" y="6" width="12" height="12" />
        </svg>
      </Button>
    );
  }

  const isDisabled =
    typeof context.value !== 'string' || context.value.trim().length === 0;

  return (
    <div className="flex w-full items-center justify-between pt-2">
      {children}
      <Button
        className={cn(
          'h-fit shrink-0 rounded-full border p-1.5 dark:border-zinc-600',
          className,
        )}
        disabled={isDisabled}
        onClick={(event) => {
          event.preventDefault();
          if (!isDisabled) {
            onSubmit?.();
          }
        }}
        {...props}
      >
        <ArrowUpIcon />
      </Button>
    </div>
  );
}

ChatInputSubmit.displayName = 'ChatInputSubmit';

export { ChatInput, ChatInputTextArea, ChatInputSubmit };
