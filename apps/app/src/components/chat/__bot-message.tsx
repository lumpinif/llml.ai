'use client';

import { cn } from '@llml/ui/lib/utils';
import { MemoizedReactMarkdown } from './__markdown';

export function BotMessage({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <MemoizedReactMarkdown
      className={cn(
        'prose prose-neutral prose-a:text-accent-foreground/50',
        className,
      )}
    >
      {content}
    </MemoizedReactMarkdown>
  );
}
