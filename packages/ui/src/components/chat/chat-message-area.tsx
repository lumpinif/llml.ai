import { Button } from '@llml/ui/components/ui/button';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import { cn } from '@llml/ui/lib/utils';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { useStickToBottom } from 'use-stick-to-bottom';

type ScrollButtonAlignment = 'left' | 'center' | 'right';

interface ScrollButtonProps {
  onClick: () => void;
  alignment?: ScrollButtonAlignment;
  className?: string;
}

export function ScrollButton({
  onClick,
  alignment = 'right',
  className,
}: ScrollButtonProps) {
  const alignmentClasses = {
    left: 'left-4',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-4',
  };

  return (
    <Button
      variant="secondary"
      size="icon"
      className={cn(
        'absolute bottom-4 w-fit rounded-full shadow-lg hover:bg-secondary sm:px-4',
        alignmentClasses[alignment],
        className,
      )}
      onClick={onClick}
    >
      <p className="max-sm:hidden">Scroll to Bottom</p>
      <ChevronDown className="h-4 w-4" />
    </Button>
  );
}

interface ChatMessageAreaProps {
  children: ReactNode;
  className?: string;
  scrollButtonAlignment?: ScrollButtonAlignment;
}

export function ChatMessageArea({
  children,
  className,
  scrollButtonAlignment = 'right',
}: ChatMessageAreaProps) {
  // const [containerRef, showScrollButton, scrollToBottom] =
  //   useScrollToBottom<HTMLDivElement>();
  const { scrollRef, contentRef, scrollToBottom, isAtBottom } =
    useStickToBottom({ initial: false });

  return (
    <ScrollArea ref={scrollRef} className="relative flex-1">
      <div ref={contentRef}>
        <div className={cn(className, 'min-h-0')}>{children}</div>
      </div>
      {!isAtBottom && (
        <ScrollButton
          onClick={scrollToBottom}
          alignment={scrollButtonAlignment}
          className="absolute bottom-4 rounded-full bg-secondary/70 shadow-lg backdrop-blur-md hover:bg-secondary/70"
        />
      )}
    </ScrollArea>
  );
}

ChatMessageArea.displayName = 'ChatMessageArea';
