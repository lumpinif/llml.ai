'use client';

// import { TextMorph } from '@llml/ui/components/ui/text-morph';
import { cn } from '@llml/ui/lib/utils';
import { Check, Copy } from 'lucide-react';
import { memo, useState } from 'react';

type ButtonCopyProps = {
  text: string;
  className?: string;
  buttonText?: string;
  children?: React.ReactNode;
  withCheck?: boolean;
  textMorphClassName?: string;
  copiedIndicator?: React.ReactNode | string;
};

function ButtonCopyComponent({
  text,
  className,
  buttonText = 'Copy',
  children,
  withCheck = false,
  textMorphClassName,
  copiedIndicator = 'Copied',
}: ButtonCopyProps) {
  const [hasCopyLabel, setHasCopyLabel] = useState(false);

  const onCopy = () => {
    navigator.clipboard.writeText(text);
    setHasCopyLabel(true);

    setTimeout(() => {
      setHasCopyLabel(false);
    }, 1000);
  };

  const checkClassName = cn(
    'transition-colors duration-200 ease-out',
    hasCopyLabel
      ? '!text-green-500'
      : 'text-muted-foreground dark:text-muted-foreground hover:text-primary',
  );

  return (
    <button
      onClick={onCopy}
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 text-muted-foreground text-xs transition-colors duration-200 ease-out hover:bg-muted',
        className,
      )}
    >
      {children}
      {withCheck &&
        (hasCopyLabel ? (
          <Check className={cn('size-4', checkClassName)} />
        ) : (
          <Copy className={cn('size-4', checkClassName)} />
        ))}
      {/* <TextMorph
        className={cn(withCheck && checkClassName, textMorphClassName)}
        as="span"
      >
        {hasCopyLabel ? 'Copied' : buttonText}
      </TextMorph> */}
      {hasCopyLabel
        ? typeof copiedIndicator === 'string'
          ? copiedIndicator
          : copiedIndicator
        : buttonText}
    </button>
  );
}

export const ButtonCopy = memo(
  ButtonCopyComponent,
  (prevProps, nextProps) =>
    prevProps.text === nextProps.text &&
    prevProps.className === nextProps.className &&
    prevProps.buttonText === nextProps.buttonText &&
    prevProps.children === nextProps.children &&
    prevProps.withCheck === nextProps.withCheck &&
    prevProps.textMorphClassName === nextProps.textMorphClassName,
);
