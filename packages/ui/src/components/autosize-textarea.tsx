'use client';

import { Textarea } from '@llml/ui/components/ui/textarea';
import { cn } from '@llml/ui/lib/utils';
import * as React from 'react';
import { useCallback } from 'react';
import { TextareaToolBar } from './crawl-textarea-tool-bar';

interface AutosizeTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  onSubmit?: () => void;
  maxHeight?: number;
  minHeight?: number;
  children?: React.ReactNode;
  containerClassName?: string;
}

export const AutosizeTextarea = React.forwardRef<
  HTMLTextAreaElement,
  AutosizeTextareaProps
>(
  (
    {
      className,
      onSubmit,
      maxHeight,
      minHeight = 52,
      children,
      containerClassName,
      name,
      form,
      ...props
    },
    ref,
  ) => {
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
    const formRef = React.useRef<HTMLFormElement | null>(null);
    const [content, setContent] = React.useState('');

    const handleInput = useCallback(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        const newHeight = Math.min(
          maxHeight ?? Number.MAX_SAFE_INTEGER,
          Math.max(minHeight, textareaRef.current.scrollHeight),
        );
        textareaRef.current.style.height = `${newHeight}px`;
      }
    }, [maxHeight, minHeight]);

    React.useEffect(() => {
      handleInput();
    }, [content, handleInput]);

    const handleSubmit = () => {
      if (onSubmit) {
        onSubmit();
      } else if (name && formRef.current) {
        // If no onSubmit handler is provided and we have a name, submit the form
        formRef.current.submit();
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleSubmit();
      }
    };

    // Find the closest form element and store its reference
    React.useEffect(() => {
      if (textareaRef.current) {
        formRef.current = textareaRef.current.closest('form');
      }
    }, []);

    return (
      <div
        data-has-content={content.length > 0}
        className={cn(
          'group peer relative flex flex-col items-center',
          containerClassName,
        )}
      >
        <div
          className={cn(
            'relative flex-1 flex-col',
            'flex min-h-[60px] w-full rounded-lg border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
            className,
          )}
        >
          <Textarea
            ref={(e) => {
              if (typeof ref === 'function') {
                ref(e);
              } else if (ref) {
                ref.current = e;
              }
              textareaRef.current = e;
            }}
            name={name}
            form={form}
            className={cn(
              'resize-none border-none px-0 text-base outline-none focus-visible:ring-0 focus-visible:ring-offset-0',
              'scrollbar-thin scrollbar-track-transparent scrollbar-thumb-rounded-full scrollbar-track-rounded-full scrollbar-thumb-muted',
            )}
            onChange={(e) => setContent(e.target.value)}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            rows={1}
            style={{
              minHeight: `${minHeight}px`,
              maxHeight: maxHeight ? `${maxHeight}px` : undefined,
            }}
            {...props}
          />
          <TextareaToolBar hasContent={content.length > 0}>
            {children}
          </TextareaToolBar>
        </div>
      </div>
    );
  },
);

AutosizeTextarea.displayName = 'AutosizeTextarea';
