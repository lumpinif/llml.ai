'use client';

import { Button } from '@llml/ui/components/ui/button';
import { Textarea } from '@llml/ui/components/ui/textarea';
import Link from 'next/link';

import type { UseChatHelpers } from '@ai-sdk/react';
import type { Profiles } from '@llml/supabase/types';
import { useOptInCards } from '@llml/ui/hooks/opt-in-cards-provider';
import { useTextareaResize } from '@llml/ui/hooks/use-textarea-resize';
import { cn } from '@llml/ui/lib/utils';
import { ArrowUpIcon, Paperclip, Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import React from 'react';
import { useLocalStorage } from 'usehooks-ts';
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
  userProfile?: Profiles | null;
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
  userProfile,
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
    userProfile,
  };
  const { isCallToUpdateCardClosed } = useOptInCards();

  const showGlowEffect = isStreaming || isSubmitted;

  return (
    <ChatInputContext.Provider value={contextValue}>
      <div className="relative rounded-2xl">
        {showGlowEffect && (
          <motion.div
            className="!z-50 pointer-events-none absolute inset-0"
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
              // mode="colorShift"
              mode="breathe"
              blur="medium"
              duration={10}
              scale={1.01}
              className="-translate-y-8"
            />
          </motion.div>
        )}
        <ChatInputCallToUpgrade>
          <div
            className={cn(
              '!z-50 relative overflow-hidden',
              variant === 'default' &&
                'flex w-full flex-col items-end rounded-2xl border border-input bg-background-subtle/60 p-2 focus-within:outline-none focus-within:ring-1 focus-within:ring-ring/30 dark:bg-background-subtle/80',
              variant === 'unstyled' && 'flex w-full items-start gap-2',
              'dark:border-none dark:shadow-top',
              isCallToUpdateCardClosed && 'dark:shadow-outline',
              className,
            )}
          >
            {children}
          </div>
        </ChatInputCallToUpgrade>
      </div>
    </ChatInputContext.Provider>
  );
}

ChatInput.displayName = 'ChatInput';

interface ChatInputCallToUpdateProps {
  children?: React.ReactNode;
}

function ChatInputCallToUpgrade({ children }: ChatInputCallToUpdateProps) {
  const { userProfile, isStreaming, isSubmitted } = useChatInput();
  const [glowEffect, setGlowEffect] = useState(false);
  const { isCallToUpdateCardClosed, closeCallToUpdateCard } = useOptInCards();

  const closeCard = () => {
    closeCallToUpdateCard();
    setGlowEffect(false);
  };

  const showGlowEffect = glowEffect;

  return (
    <div className="!z-50 relative h-fit w-full select-none rounded-2xl">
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
            // colors={['#0894FF', '#C959DD', '#FF2E54', '#FF9004']}
            mode="flowHorizontal"
            blur="medium"
            duration={10}
            scale={0.985}
            className="-translate-y-1"
          />
        </motion.div>
      )}
      <div
        className={cn(
          '!z-50 relative h-fit w-full overflow-hidden rounded-2xl border text-xs ',
          'bg-muted dark:shadow-top',
          'transition-all duration-300 ease-out',
          'bg-muted/80 backdrop-blur-md dark:border-none dark:bg-muted/45',
          showGlowEffect && 'dark:shadow-outline',
        )}
      >
        {!isCallToUpdateCardClosed &&
          (!userProfile || userProfile?.plan === 'free') && (
            // biome-ignore lint/nursery/noStaticElementInteractions: <explanation>
            <div
              onMouseEnter={() => setGlowEffect(true)}
              onMouseLeave={() => setGlowEffect(false)}
              className="relative mb-1 flex items-center justify-between pt-2 pr-2 pl-4"
            >
              <p
                className={cn(
                  'text-muted-foreground',
                  showGlowEffect && 'text-primary',
                )}
              >
                Get more models and higher limits.
              </p>
              <div className="relative flex items-center gap-x-2">
                <Link
                  href={'/pricing'}
                  className="peer inline-flex items-center rounded-full bg-transparent font-semibold text-foreground/70 text-xs leading-5 outline-none transition-all duration-300 ease-out hover:text-foreground"
                >
                  <Sparkles
                    className={cn(
                      'mr-1 size-4 text-muted-foreground/80',
                      showGlowEffect && 'text-muted-foreground',
                    )}
                  />
                  Upgrade
                </Link>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={closeCard}
                  className="ml-1 size-4 text-muted-foreground hover:text-foreground [&_svg]:size-3"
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

ChatInputCallToUpgrade.displayName = 'ChatInputCallToUpgrade';

interface ChatInputTextAreaProps extends React.ComponentProps<typeof Textarea> {
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  onSubmit?: () => void;
  variant?: 'default' | 'unstyled';
  setInput: UseChatHelpers['setInput'];
  status?: UseChatHelpers['status'];
}

// Debounce function to limit expensive operations
function useDebounce<T>(
  callback: (value: T) => void,
  delay: number,
): (value: T) => void {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  return useCallback(
    (value: T) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callback(value);
      }, delay);
    },
    [callback, delay],
  );
}

function ChatInputTextAreaComponent({
  onSubmit: onSubmitProp,
  value: valueProp,
  onChange: onChangeProp,
  className,
  variant: variantProp,
  setInput,
  status,
  placeholder = 'How can I help?',
  ...props
}: ChatInputTextAreaProps) {
  const context = useContext(ChatInputContext);
  const value = valueProp ?? context.value ?? '';
  const onSubmit = onSubmitProp ?? context.onSubmit;
  const rows = context.rows ?? 1;

  const [localStorageInput, setLocalStorageInput] = useLocalStorage(
    'input',
    '',
  );

  const lastInput = useRef(value);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Debounce the localStorage update to avoid performance issues
  const debouncedSetLocalStorage = useDebounce((newValue: string) => {
    setLocalStorageInput(newValue);
  }, 300);

  // Run once after hydration
  useEffect(() => {
    if (textareaRef.current) {
      const domValue = textareaRef.current.value;
      // Prefer DOM value over localStorage to handle hydration
      const finalValue = domValue || localStorageInput || '';
      setInput(finalValue);
    }
    // Only run once after hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle error state
  useEffect(() => {
    if (status === 'error') {
      setInput(lastInput.current);
    }
  }, [status, setInput]);

  // Update localStorage when value changes, but debounced
  useEffect(() => {
    debouncedSetLocalStorage(value);
  }, [value, debouncedSetLocalStorage]);

  // Memoize the onChange handler to prevent recreating on each render
  const handleOnChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInput(e.target.value);
      lastInput.current = e.target.value;
    },
    [setInput],
  );

  // Convert parent variant to textarea variant unless explicitly overridden
  const variant =
    variantProp ?? (context.variant === 'default' ? 'unstyled' : 'default');

  // Use the resize hook with memoized dependencies
  const resizedTextareaRef = useTextareaResize(value, rows);

  // Create a callback ref that handles the auto-resize functionality
  const combinedRef = useCallback(
    (node: HTMLTextAreaElement | null) => {
      // Update our local ref
      textareaRef.current = node;

      // Update the resize ref
      if (resizedTextareaRef && node) {
        resizedTextareaRef.current = node;
      }
    },
    [resizedTextareaRef],
  );

  // Memoize the keydown handler
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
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
    },
    [onSubmit, value],
  );

  // Memoize the className to prevent recalculation
  const textareaClassName = useMemo(
    () =>
      cn(
        'tracking-normal max-h-[450px] min-h-14 resize-none overflow-x-hidden px-2 py-1 max-md:min-h-20 md:text-lg xl:min-h-16',
        variant === 'unstyled' &&
          'border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0',
        className,
      ),
    [variant, className],
  );

  return (
    <Textarea
      autoFocus={true}
      ref={combinedRef}
      rows={rows}
      value={value}
      onChange={handleOnChange}
      onKeyDown={handleKeyDown}
      id={CHAT_INPUT_TEXTAREA_ID}
      className={textareaClassName}
      placeholder={placeholder}
      {...props}
    />
  );
}

// Memoize the component to prevent unnecessary re-renders
const ChatInputTextArea = memo(ChatInputTextAreaComponent);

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
