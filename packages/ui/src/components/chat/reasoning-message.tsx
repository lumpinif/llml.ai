import { Button } from '@llml/ui/components/ui/button';
import type { Message } from 'ai';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { type ComponentPropsWithoutRef, useState } from 'react';

interface ReasoningMessageProps extends ComponentPropsWithoutRef<'div'> {
  id: Message['id'];
  reasoning: Message['reasoning'];
}

export function ReasoningMessage({
  id,
  reasoning,
  ...props
}: ReasoningMessageProps) {
  const [hiddenReasonings, setHiddenReasonings] = useState<
    Record<string, boolean>
  >({});

  const toggleReasoning = (messageId: string) => {
    setHiddenReasonings((prev) => ({
      ...prev,
      [messageId]: !prev[messageId],
    }));
  };
  return (
    <div className="rounded-xl p-1" {...props}>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => toggleReasoning(id)}
        className="flex items-center gap-1.5 rounded-full px-3 py-1 font-medium text-xs transition-all"
      >
        {hiddenReasonings[id] ? (
          <>
            <ChevronDownIcon size={14} />
            <span className="opacity-90">Show Reasoning</span>
          </>
        ) : (
          <>
            <ChevronUpIcon size={14} />
            <span className="opacity-90">Hide Reasoning</span>
          </>
        )}
      </Button>
      {!hiddenReasonings[id] && (
        <div className="minimal-scrollbar mt-1 max-h-80 overflow-y-scroll scroll-smooth rounded-xl border p-3 text-muted-foreground transition-all duration-300 ease-out">
          <div className="text-xs leading-relaxed">{reasoning}</div>
        </div>
      )}
    </div>
  );
}
