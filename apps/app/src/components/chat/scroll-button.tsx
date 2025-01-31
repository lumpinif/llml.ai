import { Button } from '@llml/ui/components/ui/button';
import { SquareChevronDown } from 'lucide-react';
import type { ScrollToBottom } from 'use-stick-to-bottom';

export function ScrollToBottomButton({
  scrollToBottom,
}: {
  scrollToBottom: ScrollToBottom;
}) {
  return (
    <>
      <Button
        variant={'ghost'}
        className="fixed right-1/2 bottom-28 left-1/2 z-50 w-fit translate-x-[-50%] rounded-full bg-accent/50 text-muted-foreground text-xs backdrop-blur-2xl"
        onClick={() => scrollToBottom()}
      >
        Scroll to Bottom
        <SquareChevronDown className="size-4" />
      </Button>
    </>
  );
}
