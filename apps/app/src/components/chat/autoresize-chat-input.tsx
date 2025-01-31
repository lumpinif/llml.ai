'use client';

import { Button, type ButtonProps } from '@llml/ui/components/ui/button';
import { Textarea } from '@llml/ui/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { cn } from '@llml/ui/lib/utils';
import { Globe, Paperclip, Send } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import React, {
  useRef,
  useEffect,
  type TextareaHTMLAttributes,
  useState,
  memo,
} from 'react';
import { ModelSelector } from './model-selector';

interface AutoResizeChatInputProps
  extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'value' | 'onChange'
  > {
  value: string;
  onChange: (value: string) => void;
  selectedModelId: string;
  minHeight?: number;
  maxHeight?: number;
  onFileSelect?: (file: File) => void;
  className?: string;
  submitButtonProps?: ButtonProps;
}

function PureAutoResizeChatInput({
  id = 'ai-input-with-search',
  value,
  className,
  minHeight = 48,
  maxHeight = 164,
  onChange,
  onFileSelect,
  selectedModelId,
  submitButtonProps: buttonProps,
  ...props
}: AutoResizeChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showSearch, setShowSearch] = useState(false);

  const resizeTextarea = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  useEffect(() => {
    resizeTextarea();
  }, [value]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect?.(file);
    }
  };

  return (
    <div className={cn('relative mx-auto flex w-full flex-col', className)}>
      <Textarea
        {...props}
        value={value}
        rows={1}
        style={{
          minHeight: `${minHeight}px`,
          maxHeight: `${maxHeight}px`,
        }}
        className={cn(
          'overflow-y-auto',
          'peer w-full resize-none rounded-t-xl rounded-b-none border-none bg-black/5 px-6 pt-3 text-primary leading-[1.2] placeholder:text-muted-foreground focus-visible:ring-0 dark:bg-white/5',
          'scrollbar-thin scrollbar-track-transparent scrollbar-thumb-rounded-full scrollbar-track-rounded-full scrollbar-thumb-muted',
        )}
        ref={textareaRef}
        onChange={(e) => {
          onChange?.(e.target.value);
          resizeTextarea();
        }}
      />

      <div
        data-disabled={props.disabled}
        className="rounded-b-none bg-black/5 py-2 data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50 dark:bg-white/5"
      >
        <div className="flex items-center gap-2 px-2">
          <ModelSelector selectedModelId={selectedModelId} />
          <label className="cursor-pointer rounded-lg bg-black/5 p-2 dark:bg-white/5">
            <input type="file" className="hidden" onChange={handleFileChange} />
            <Paperclip className="h-4 w-4 text-black/40 transition-colors hover:text-black dark:text-white/40 dark:hover:text-white" />
          </label>
          <button
            type="button"
            onClick={() => setShowSearch(!showSearch)}
            className={cn(
              'flex h-8 items-center gap-2 rounded-full border px-1.5 py-1 transition-all',
              showSearch
                ? 'border-sky-400 bg-sky-500/15 text-sky-500'
                : 'border-transparent bg-black/5 text-black/40 hover:text-black dark:bg-white/5 dark:text-white/40 dark:hover:text-white',
            )}
          >
            <div className="flex h-4 w-4 flex-shrink-0 items-center justify-center">
              <motion.div
                animate={{
                  rotate: showSearch ? 180 : 0,
                  scale: showSearch ? 1.1 : 1,
                }}
                whileHover={{
                  rotate: showSearch ? 180 : 15,
                  scale: 1.1,
                  transition: {
                    type: 'spring',
                    stiffness: 300,
                    damping: 10,
                  },
                }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 25,
                }}
              >
                <Globe
                  className={cn(
                    'h-4 w-4',
                    showSearch ? 'text-sky-500' : 'text-inherit',
                  )}
                />
              </motion.div>
            </div>
            <AnimatePresence>
              {showSearch && (
                <motion.span
                  initial={{ width: 0, opacity: 0 }}
                  animate={{
                    width: 'auto',
                    opacity: 1,
                  }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-shrink-0 overflow-hidden whitespace-nowrap text-sky-500 text-sm"
                >
                  Search
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
        <div className="absolute right-3 bottom-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size={'sm'}
                type="button"
                variant={'ghost'}
                className={cn(
                  'rounded-lg p-2 transition-all',
                  value &&
                    'text-sky-500 hover:bg-sky-500/15 hover:text-sky-500',
                )}
                {...buttonProps}
              >
                <Send className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent sideOffset={12}>Submit</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

export const AutoResizeChatInput = memo(
  PureAutoResizeChatInput,
  (prevProps, nextProps) => {
    return (
      prevProps.value === nextProps.value &&
      prevProps.onChange === nextProps.onChange &&
      prevProps.onFileSelect === nextProps.onFileSelect
    );
  },
);
