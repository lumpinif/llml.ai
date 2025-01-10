'use client';

import { Button, type ButtonProps } from '@llml/ui/components/ui/button';
import { cn } from '@llml/ui/lib/utils';
import { SendHorizontal } from 'lucide-react';

interface SubmitButtonProps extends ButtonProps {}

interface TextareaToolBarProps {
  hasContent?: boolean;
  className?: string;
  children?: React.ReactNode;
  submitButtonProps?: SubmitButtonProps;
}

export function TextareaToolBar({
  children,
  className,
  hasContent,
  submitButtonProps,
}: TextareaToolBarProps) {
  return (
    <div className={cn('flex items-center justify-end', className)}>
      {children}
      <Button
        size="icon"
        type="submit"
        aria-label="submit"
        disabled={!hasContent}
        {...submitButtonProps}
      >
        <SendHorizontal className="size-4" />
      </Button>
    </div>
  );
}
