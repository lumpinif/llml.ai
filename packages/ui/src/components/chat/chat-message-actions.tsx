import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { cn } from '@llml/ui/lib/utils';
import { memo } from 'react';

export type ChatMessageActionsProps = {
  children: React.ReactNode;
  className?: string;
} & React.HTMLProps<HTMLDivElement>;

const ChatMessageActions = memo(
  ({ children, className, ...props }: ChatMessageActionsProps) => (
    <div
      className={cn('flex items-center text-muted-foreground', className)}
      {...props}
    >
      {children}
    </div>
  ),
);

ChatMessageActions.displayName = 'ChatMessageActions';

export type ChatMessageActionProps = {
  className?: string;
  tooltip: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
} & React.ComponentProps<typeof Tooltip>;

const ChatMessageAction = memo(
  ({
    tooltip,
    children,
    className,
    side = 'bottom',
    ...props
  }: ChatMessageActionProps) => {
    return (
      <Tooltip {...props}>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side={side} className={className}>
          {tooltip}
        </TooltipContent>
      </Tooltip>
    );
  },
);

ChatMessageAction.displayName = 'ChatMessageAction';

export { ChatMessageActions, ChatMessageAction };
