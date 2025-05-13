import { Button } from '@llml/ui/components/ui/button';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import { cn } from '@llml/ui/lib/utils';
import { ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useState } from 'react';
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
    left: 'left-2',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-2',
  };

  return (
    <Button
      variant="secondary"
      size="icon"
      className={cn(
        'absolute bottom-0 w-fit rounded-full shadow-md hover:bg-secondary sm:px-4',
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
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  const { scrollRef, contentRef, scrollToBottom, isAtBottom } =
    useStickToBottom({
      initial: pathname !== '/why-llml' ? 'instant' : false,
    });

  // prevents the layout shift accidentally triggers scrollButton on initial render
  useEffect(() => {
    // Use RAF to ensure we're in the browser and after initial render
    const raf = requestAnimationFrame(() => {
      setMounted(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <ScrollArea ref={scrollRef} className="relative flex-1">
      <div ref={contentRef}>
        <div
          className={cn(
            className,
            'mx-auto min-h-0 w-full max-w-2xl space-y-6 px-4 2xl:max-w-4xl',
          )}
        >
          {children}
        </div>
      </div>
      {!isAtBottom && mounted && (
        <div className="sticky bottom-0 z-50 mx-auto h-fit w-full max-w-2xl 2xl:max-w-4xl">
          <ScrollButton
            onClick={scrollToBottom}
            alignment={scrollButtonAlignment}
            className="absolute bottom-3 rounded-full bg-background-subtle/70 backdrop-blur transition-transform duration-300 ease-out hover:translate-y-1 hover:bg-secondary/70 active:scale-95"
          />
        </div>
      )}
    </ScrollArea>
  );
}

ChatMessageArea.displayName = 'ChatMessageArea';
