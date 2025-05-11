'use client';

import { Button } from '@llml/ui/components/ui/button';
import { Textarea } from '@llml/ui/components/ui/textarea';
import Link from 'next/link';

import type { UseChatHelpers } from '@ai-sdk/react';
import type { Profiles } from '@llml/supabase/types';
import { useOptInCards } from '@llml/ui/hooks/opt-in-cards-provider';
import { useTextareaResize } from '@llml/ui/hooks/use-textarea-resize';
import { cn } from '@llml/ui/lib/utils';
import type { Attachment } from 'ai';
import { ArrowUpIcon, FileUp, Paperclip, Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import React, {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useLocalStorage } from 'usehooks-ts';
import { GlowEffect } from '../glow-effect';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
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

export interface UploadableAttachment {
  file: File;
  progress: number;
  errorMessage?: string;
  attachmentAISDK?: Attachment;
  status: 'pending' | 'uploading' | 'done' | 'error';
}

interface ChatInputContextValue {
  rows?: number;
  value?: string;
  onStop?: () => void;
  onSubmit?: () => void;
  isStreaming?: boolean;
  isSubmitted?: boolean;
  multipleUpload?: boolean;
  isShowCallToUpdate?: boolean;
  userProfile?: Profiles | null;
  variant?: 'default' | 'unstyled';
  enableAttachment?: Map<string, boolean>;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  /* attachments */
  onFileRemove?: (file: File) => void;
  onFileUpload?: (files: File[]) => void;
  isUploading?: boolean;
  attachments?: UploadableAttachment[];
  setIsUploading?: (isUploading: boolean) => void;
  setAttachments?: (attachments: UploadableAttachment[]) => void;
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
  onCallToUpdateCardClick?: () => void;
}

function ChatInput({
  value,
  onStop,
  children,
  className,
  onChange,
  onSubmit,
  rows = 1,
  isSubmitted,
  userProfile,
  isStreaming,
  multipleUpload,
  enableAttachment,
  variant = 'default',
  isShowCallToUpdate,
  /* attachments */
  attachments,
  isUploading,
  onFileRemove,
  onFileUpload,
  setIsUploading,
  setAttachments,
  /* Call to update */
  onCallToUpdateCardClick,
}: ChatInputProps) {
  const contextValue: ChatInputContextValue = {
    rows,
    value,
    onStop,
    variant,
    onChange,
    onSubmit,
    isStreaming,
    isSubmitted,
    userProfile,
    multipleUpload,
    enableAttachment,
    isShowCallToUpdate,
    /* attachments */
    attachments,
    isUploading,
    onFileRemove,
    onFileUpload,
    setIsUploading,
    setAttachments,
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
        <ChatInputCallToUpgrade onClick={onCallToUpdateCardClick}>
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
            <ChatInputFileCarousel
              attachments={attachments}
              onFileRemove={onFileRemove}
            />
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
  onClick?: () => void;
}

function ChatInputCallToUpgrade({
  children,
  onClick,
}: ChatInputCallToUpdateProps) {
  const { userProfile } = useChatInput();
  const [glowEffect, setGlowEffect] = useState(false);
  const { isCallToUpdateCardClosed, closeCallToUpdateCard } = useOptInCards();

  const closeCard = () => {
    closeCallToUpdateCard();
    setGlowEffect(false);
  };

  const showGlowEffect = glowEffect;

  const showCallToUpdateCard =
    !isCallToUpdateCardClosed && (!userProfile || userProfile?.plan === 'free');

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
        {showCallToUpdateCard && (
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
                onClick={() => {
                  onClick?.();
                }}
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
  variant?: 'default' | 'unstyled';
  status?: UseChatHelpers['status'];
  onSubmit?: () => void;
  setInput: UseChatHelpers['setInput'];
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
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
  status,
  className,
  setInput,
  value: valueProp,
  variant: variantProp,
  onSubmit: onSubmitProp,
  onChange: onChangeProp,
  placeholder = 'How can I help?',
  ...props
}: ChatInputTextAreaProps) {
  const context = useChatInput();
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
        if (
          typeof value !== 'string' ||
          value.trim().length === 0 ||
          context.isUploading
        ) {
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
      rows={rows}
      value={value}
      autoFocus={true}
      ref={combinedRef}
      placeholder={placeholder}
      onChange={handleOnChange}
      onKeyDown={handleKeyDown}
      id={CHAT_INPUT_TEXTAREA_ID}
      className={textareaClassName}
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
  const context = useChatInput();
  const onStop = onStopProp ?? context.onStop;
  const onSubmit = onSubmitProp ?? context.onSubmit;
  const isStreaming =
    loadingProp ?? (context.isStreaming || context.isSubmitted);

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
    context.isUploading ||
    typeof context.value !== 'string' ||
    context.value.trim().length === 0;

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
  const { attachments, onFileRemove, onFileUpload, multipleUpload } =
    useChatInput();

  return (
    <div className={cn('flex w-full items-center justify-between', className)}>
      <div className="flex items-center gap-x-1">
        <ChatInputAttachment
          attachments={attachments}
          onFileRemove={onFileRemove}
          onFileUpload={onFileUpload}
          multipleUpload={multipleUpload}
        />
        {children}
      </div>
      <ChatInputSubmit />
    </div>
  );
}

ChatInputToolBar.displayName = 'ChatInputToolBar';

interface ChatInputAttachmentProps extends ChatInputContextValue {
  className?: string;
  accept?: string;
  multipleUpload?: boolean;
}

function ChatInputAttachment({
  className,
  onFileRemove,
  onFileUpload,
  multipleUpload,
  accept = '.txt,.md,image/jpeg,image/png,image/gif,image/webp,image/svg,image/heic,image/heif',
  ...props
}: ChatInputAttachmentProps) {
  const context = useChatInput();
  const dragCounter = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);

  const userProfile = context.userProfile;
  const isDisabled =
    props.isStreaming || context.isStreaming || context.isSubmitted;

  const enableAttachment = context.enableAttachment;
  const isSupportedByModel = enableAttachment?.get('isSupportedByModel');
  // const isPremiumUser = enableAttachment?.get('isPremiumUser');
  const isUserLoggedIn = enableAttachment?.get('isUserLoggedIn');

  // files pasting handling
  const handlePaste = useCallback(
    async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const hasImageContent = Array.from(items).some((item) =>
        item.type.startsWith('image/'),
      );

      if (!userProfile && hasImageContent) {
        e.preventDefault();
        return;
      }

      if (userProfile && hasImageContent) {
        const imageFiles: File[] = [];

        for (const item of Array.from(items)) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
              const newFile = new File(
                [file],
                `pasted-image-${Date.now()}.${file.type.split('/')[1]}`,
                { type: file.type },
              );
              imageFiles.push(newFile);
            }
          }
        }

        if (imageFiles.length > 0) {
          onFileUpload?.(imageFiles);
        }
      }
    },
    [userProfile, onFileUpload],
  );

  // paste event listener
  useEffect(() => {
    const el = fileInputRef.current;
    if (!el) return;
    el.addEventListener('paste', handlePaste);
    return () => el.removeEventListener('paste', handlePaste);
  }, [handlePaste]);

  const handleUpButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFiles = (files: FileList) => {
    const newFiles = Array.from(files);
    if (multipleUpload) {
      onFileUpload?.(newFiles);
    } else {
      onFileUpload?.(newFiles.slice(0, 1));
    }
  };

  // drag and drop event listeners
  useEffect(() => {
    const handleDrag = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDragIn = (e: DragEvent) => {
      handleDrag(e);
      dragCounter.current++;
      if (e.dataTransfer?.items.length) setIsDragging(true);
    };

    const handleDragOut = (e: DragEvent) => {
      handleDrag(e);
      dragCounter.current--;
      if (dragCounter.current === 0) setIsDragging(false);
    };

    const handleDrop = (e: DragEvent) => {
      handleDrag(e);
      setIsDragging(false);
      dragCounter.current = 0;
      if (e.dataTransfer?.files.length) {
        handleFiles(e.dataTransfer.files);
      }
    };

    window.addEventListener('dragenter', handleDragIn);
    window.addEventListener('dragleave', handleDragOut);
    window.addEventListener('dragover', handleDrag);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragenter', handleDragIn);
      window.removeEventListener('dragleave', handleDragOut);
      window.removeEventListener('dragover', handleDrag);
      window.removeEventListener('drop', handleDrop);
    };
  }, [handleFiles, onFileUpload, multipleUpload]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      handleFiles(e.target.files);
      e.target.value = '';
    }
  };

  if (!isSupportedByModel || !isUserLoggedIn) {
    return (
      <Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button
                size="sm"
                type="button"
                variant="secondary"
                className="size-9 rounded-full border border-border bg-transparent dark:bg-secondary"
                aria-label="Add files"
              >
                <Paperclip className="size-4" />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent>Add files</TooltipContent>
        </Tooltip>
        <PopoverContent className="p-2">
          {!isSupportedByModel ? (
            <div className="text-secondary-foreground text-sm">
              This model does not support file uploads.
              <br />
              Please select another model.
            </div>
          ) : // !isPremiumUser ? (
          //   <div className="text-secondary-foreground text-sm">
          //     You need a subscription plan to upload files.
          //     <br />
          //     Please upgrade your plan.
          //   </div>
          // ) :
          !isUserLoggedIn ? (
            <div className="text-secondary-foreground text-sm">
              You need to be logged in to upload files.
              <br />
              Please log in.
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <>
      <input
        type="file"
        aria-hidden
        accept={accept}
        ref={fileInputRef}
        className="hidden"
        disabled={isDisabled}
        multiple={multipleUpload}
        onChange={handleFileChange}
      />
      <Tooltip delayDuration={50}>
        <TooltipTrigger asChild>
          <Button
            size={'icon'}
            variant={'ghost'}
            disabled={isDisabled}
            onClick={handleUpButtonClick}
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
      <ChatInputFileUploadDropzone
        isDragging={isDragging}
        isDisabled={isDisabled}
      >
        <div className="flex flex-col items-center rounded-lg border border-input border-dashed bg-background p-8">
          <FileUp className="size-8 text-muted-foreground" />
          <span className="mt-4 mb-1 font-medium text-lg">Drop files here</span>
          <span className="text-muted-foreground text-sm">
            Drop any files here to add it to the conversation
          </span>
        </div>
      </ChatInputFileUploadDropzone>
    </>
  );
}

ChatInputAttachment.displayName = 'ChatInputAttachment';

interface FileCarouselProps extends ChatInputContextValue {}

function ChatInputFileCarousel({
  attachments,
  onFileRemove,
}: FileCarouselProps) {
  if (!attachments) {
    return null;
  }

  return (
    <>
      {attachments.length > 0 && (
        <div key="files-list" className="w-full overflow-hidden">
          <div className="scrollbar-none flex flex-row overflow-x-auto px-2">
            {attachments.map((atta) => (
              <div
                className="relative shrink-0 overflow-hidden pt-2"
                key={`${atta.file.name}-${atta.file.size}-${atta.file.lastModified}`}
              >
                <ChatInputFileItem
                  attachment={atta}
                  onFileRemove={onFileRemove}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

ChatInputFileCarousel.displayName = 'ChatInputFileCarousel';

type ChatInputFileItemProps = ChatInputContextValue & {
  attachment: UploadableAttachment;
};

function ChatInputFileItem({
  attachment,
  onFileRemove,
}: ChatInputFileItemProps) {
  const handleRemove = () => {
    onFileRemove?.(attachment.file);
  };

  const file = attachment.file;
  const status = attachment.status;
  const progress = attachment.progress;

  const pending = status === 'pending';
  const uploading = status === 'uploading';
  const done = status === 'done';
  const error = status === 'error';

  return (
    <div className="relative mr-2 mb-1 flex items-center">
      <div
        title={`${done ? 'Uploaded' : uploading ? 'Uploading' : pending ? 'Pending' : error ? attachment.errorMessage : 'Unknown Error'}`}
        className={cn(
          'flex w-full items-center gap-3 rounded-2xl bg-background p-2 pr-3 transition-colors hover:bg-background-subtle',
          (uploading || pending) && 'animate-pulse',
        )}
      >
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden">
          {file.type.includes('image') ? (
            <img
              alt={file.name}
              src={URL.createObjectURL(file)}
              className="h-full w-full overflow-hidden rounded-lg object-cover"
            />
          ) : (
            <div className="text-center text-primary text-xs transition-colors duration-300 ease-out">
              {file.name.split('.').pop()?.toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex flex-col overflow-hidden">
          <span
            className={cn(
              'truncate font-medium text-xs',
              error && '!text-red-500',
            )}
          >
            {file.name}
          </span>
          <span
            className={cn(
              'text-muted-foreground text-xs transition-colors duration-300 ease-out',
              (uploading || pending) && '!text-yellow-500',
              done && '!text-green-500',
              error && '!text-red-500',
            )}
          >
            {uploading || pending
              ? `${progress}%`
              : `${(file.size / 1024).toFixed(2)} kB`}
          </span>
        </div>
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={handleRemove}
            className="-translate-y-1/2 absolute top-1 right-1 z-10 inline-flex size-6 translate-x-1/2 items-center justify-center rounded-full border-[3px] border-background bg-black text-white shadow-none transition-colors"
            aria-label="Remove file"
          >
            <X className="size-3" />
          </button>
        </TooltipTrigger>
        <TooltipContent>Remove file</TooltipContent>
      </Tooltip>
    </div>
  );
}

type ChatInputFileUploadDropzoneProps = React.HTMLAttributes<HTMLDivElement> & {
  isDragging?: boolean;
  isDisabled?: boolean;
};

function ChatInputFileUploadDropzone({
  className,
  isDragging,
  isDisabled,
  ...props
}: ChatInputFileUploadDropzoneProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!isDragging || !mounted || isDisabled) {
    return null;
  }

  const content = (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm',
        'fade-in-0 slide-in-from-bottom-10 zoom-in-90 animate-in rounded-2xl duration-150',
        className,
      )}
      {...props}
    />
  );

  return createPortal(content, document.body);
}

export {
  ChatInput,
  ChatInputAttachment,
  ChatInputSubmit,
  ChatInputTextArea,
  ChatInputToolBar,
  ChatInputFileCarousel as FileCarousel,
  focusChatInputTextArea,
};
