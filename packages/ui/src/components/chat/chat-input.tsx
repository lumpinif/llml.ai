'use client';

import { Button } from '@llml/ui/components/ui/button';
import { Textarea } from '@llml/ui/components/ui/textarea';
import Link from 'next/link';

import type { UserProfileWithActiveSub } from '@llml/supabase/types';
import { useOptInCards } from '@llml/ui/hooks/opt-in-cards-provider';
import { useTextareaResize } from '@llml/ui/hooks/use-textarea-resize';
import { cn } from '@llml/ui/lib/utils';
import { ArrowUpIcon, Paperclip, Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import type React from 'react';
import { createContext, useContext, useRef, useState } from 'react';
import { GlowEffect } from '../glow-effect';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

// Unique ID for the ChatInputTextArea
const CHAT_INPUT_TEXTAREA_ID = 'llml-chat-input-textarea';

// Utility function to focus the ChatInputTextArea
function focusChatInputTextArea(): void {
  if (typeof document !== 'undefined') {
    setTimeout(() => {
      const textarea = document.getElementById(
        CHAT_INPUT_TEXTAREA_ID,
      ) as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.focus();
      }
    }, 0);
  }
}

interface ChatInputContextValue {
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  onSubmit?: () => void;
  isStreaming?: boolean;
  isSubmitted?: boolean;
  onStop?: () => void;
  variant?: 'default' | 'unstyled';
  rows?: number;
  isAttachment?: boolean;
  isShowCallToUpdate?: boolean;
  userProfileWithActiveSub?: UserProfileWithActiveSub | null;
}

const ChatInputContext = createContext<ChatInputContextValue>({});

function useChatInput() {
  const context = useContext(ChatInputContext);
  if (!context) {
    throw new Error('useChatInput must be used within a ChatInputProvider.');
  }

  return context;
}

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
  isShowCallToUpdate,
  isAttachment,
  isSubmitted,
  userProfileWithActiveSub,
}: ChatInputProps) {
  const contextValue: ChatInputContextValue = {
    value,
    onChange,
    onSubmit,
    isStreaming,
    isSubmitted,
    onStop,
    variant,
    rows,
    isAttachment,
    isShowCallToUpdate,
    userProfileWithActiveSub,
  };

  const showGlowEffect = isStreaming || isSubmitted;

  return (
    <ChatInputContext.Provider value={contextValue}>
      <div className="relative">
        {showGlowEffect && (
          <motion.div
            className="pointer-events-none absolute inset-0"
            animate={{
              opacity: 1,
            }}
            transition={{
              duration: 0.25,
              ease: 'easeOut',
            }}
          >
            <GlowEffect
              colors={['#0894FF', '#C959DD', '#FF2E54', '#FF9004']}
              mode="colorShift"
              blur="medium"
              duration={10}
            />
          </motion.div>
        )}
        <ChatInputCallToUpdate>
          <div
            className={cn(
              'relative z-50',
              variant === 'default' &&
                'flex w-full flex-col items-end rounded-2xl border border-input bg-background-subtle p-2 focus-within:outline-none focus-within:ring-1 focus-within:ring-ring/30',
              variant === 'unstyled' && 'flex w-full items-start gap-2',
              className,
            )}
          >
            {children}
          </div>
        </ChatInputCallToUpdate>
      </div>
    </ChatInputContext.Provider>
  );
}

ChatInput.displayName = 'ChatInput';

interface ChatInputCallToUpdateProps {
  children?: React.ReactNode;
}

function ChatInputCallToUpdate({ children }: ChatInputCallToUpdateProps) {
  const { userProfileWithActiveSub } = useChatInput();
  const [showGlowEffect, setShowGlowEffect] = useState(false);
  const { isCallToUpdateCardClosed, closeCallToUpdateCard } = useOptInCards();

  const closeCard = () => {
    closeCallToUpdateCard();
  };

  return (
    <div className="!z-50 relative h-fit w-full rounded-2xl bg-muted">
      {showGlowEffect && (
        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
          }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.35,
            ease: 'easeOut',
          }}
        >
          <GlowEffect
            colors={['#0894FF', '#C959DD', '#FF2E54', '#FF9004']}
            mode="colorShift"
            blur="medium"
            duration={4}
          />
        </motion.div>
      )}
      <div className="!z-50 relative h-fit w-full rounded-2xl bg-muted text-xs">
        {!isCallToUpdateCardClosed &&
          !userProfileWithActiveSub?.subscriptions && (
            <div className="relative mb-1 flex items-center justify-between pt-2 pr-2 pl-4">
              <p className="text-muted-foreground">
                Need more messages or web browsing jobs? Get higher limits with
                Pro.
              </p>
              <div className="relative flex items-center gap-x-2">
                <Link
                  href={'/pricing'}
                  className="peer inline-flex items-center rounded-full bg-transparent font-semibold text-foreground/70 text-xs leading-5 outline-none transition-all duration-300 ease-out hover:text-foreground"
                  onMouseEnter={() => setShowGlowEffect(true)}
                  onMouseLeave={() => setShowGlowEffect(false)}
                >
                  <Sparkles className="mr-1 size-4" />
                  Upgrade
                </Link>
                <Button
                  size="icon"
                  variant="ghost"
                  className="ml-1 size-4 text-muted-foreground hover:text-foreground [&_svg]:size-3"
                  onClick={closeCard}
                >
                  <X />
                </Button>
              </div>
            </div>
          )}
        {children}
      </div>
    </div>
  );
}

ChatInputCallToUpdate.displayName = 'ChatInputCallToUpdate';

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
  placeholder = 'How can I help?',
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
      autoFocus={true}
      ref={textareaRef}
      rows={rows}
      value={value}
      onChange={onChange}
      onKeyDown={handleKeyDown}
      id={CHAT_INPUT_TEXTAREA_ID}
      className={cn(
        'max-h-[450px] min-h-14 resize-none overflow-x-hidden px-2 py-1 max-md:min-h-20 md:text-lg xl:min-h-16',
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
          'transition-all duration-200 ease-out',
          'h-fit shrink-0 rounded-sm border p-1.5 dark:border-zinc-600',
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
    <div className="flex items-center justify-between">
      {children}
      <Button
        className={cn(
          'transition-all duration-200 ease-out',
          'h-fit shrink-0 rounded-sm border p-1.5 dark:border-zinc-600',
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

interface ChatInputToolBarProps extends ChatInputContextValue {
  className?: string;
  children: React.ReactNode;
}

function ChatInputToolBar({ className, children }: ChatInputToolBarProps) {
  const { isAttachment } = useContext(ChatInputContext);

  return (
    <div className={cn('flex w-full items-center justify-between', className)}>
      <div className="flex items-center gap-x-1">
        {isAttachment && <ChatInputAttachment />}
        {children}
      </div>
      <ChatInputSubmit />
    </div>
  );
}

ChatInputToolBar.displayName = 'ChatInputToolBar';

interface ChatInputAttachmentProps extends ChatInputContextValue {
  className?: string;
}

function ChatInputAttachment({
  className,
  ...props
}: ChatInputAttachmentProps) {
  const context = useContext(ChatInputContext);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDisabled = props.isStreaming || context.isStreaming;

  // TODO: IMPLEMENT FILE UPLOADER
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={(e) => {
          // Handle file selection here
          const files = e.target.files;
          if (files && files.length > 0) {
            console.log('Files selected:', files);
          }
        }}
      />
      <Tooltip delayDuration={50}>
        <TooltipTrigger asChild>
          <Button
            variant={'ghost'}
            size={'icon'}
            disabled={isDisabled}
            onClick={handleClick}
            className={cn(
              'size-8 text-muted-foreground transition-all duration-200 ease-out hover:text-foreground',
              className,
            )}
          >
            <Paperclip />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="start">
          <span className="text-xs">Attach files</span>
        </TooltipContent>
      </Tooltip>
    </>
  );
}

ChatInputAttachment.displayName = 'ChatInputAttachment';

export {
  ChatInput,
  ChatInputAttachment,
  ChatInputSubmit,
  ChatInputTextArea,
  ChatInputToolBar,
  focusChatInputTextArea,
};
