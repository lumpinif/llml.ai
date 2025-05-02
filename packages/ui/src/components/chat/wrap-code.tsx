'use client';

import { cn } from '@llml/ui/lib/utils';
import { WrapText } from 'lucide-react';
import { memo, useEffect, useState } from 'react';
import { codeWrappingState, useCodeWrapping } from './code-wrapping-state';

// Custom event name for code wrapping changes
export const CODE_WRAPPING_EVENT = 'code-wrapping-changed';

type WrapCodeProps = {
  onToggle?: (isWrapped: boolean) => void;
  className?: string;
  buttonText?: string;
  children?: React.ReactNode;
  activeIndicator?: React.ReactNode | string;
};

function WrapCodeComponent({
  onToggle,
  className,
  buttonText = 'Wrap',
  children,
  activeIndicator = 'Wrapped',
}: WrapCodeProps) {
  // Use the shared code wrapping state
  const isActive = useCodeWrapping();
  const [mounted, setMounted] = useState(false);

  // Initialize component
  useEffect(() => {
    setMounted(true);
  }, []);

  // Call onToggle when wrapping state changes
  useEffect(() => {
    if (mounted) {
      onToggle?.(isActive);

      // Dispatch custom event to notify other components
      if (typeof window !== 'undefined') {
        const event = new CustomEvent(CODE_WRAPPING_EVENT, {
          detail: { isWrapped: isActive },
        });
        window.dispatchEvent(event);
      }
    }
  }, [isActive, mounted, onToggle]);

  const handleToggle = () => {
    codeWrappingState.toggle();
  };

  const activeClassName = cn(
    'transition-colors duration-200 ease-out',
    isActive ? 'text-teal-600' : 'text-muted-foreground',
  );

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 text-muted-foreground text-xs transition-colors duration-200 ease-out hover:bg-muted',
        className,
        activeClassName,
      )}
      aria-pressed={isActive}
    >
      {children || <WrapText className="size-4" />}
      <span className={activeClassName}>
        {isActive && typeof activeIndicator === 'string'
          ? activeIndicator
          : buttonText}
      </span>
      {isActive && typeof activeIndicator !== 'string' && activeIndicator}
    </button>
  );
}

const WrapCode = memo(WrapCodeComponent);
WrapCode.displayName = 'WrapCode';

export { WrapCode };
