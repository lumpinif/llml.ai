'use client';

import { TextMorph } from '@llml/ui/components/ui/text-morph';
import { cn } from '@llml/ui/lib/utils';
import { memo, useState } from 'react';

type ButtonCopyProps = {
  text: string;
  className?: string;
  buttonText?: string;
};

function ButtonCopyComponent({
  text,
  className,
  buttonText = 'Copy',
}: ButtonCopyProps) {
  const [hasCopyLabel, setHasCopyLabel] = useState(false);

  const onCopy = () => {
    navigator.clipboard.writeText(text);
    setHasCopyLabel(true);

    setTimeout(() => {
      setHasCopyLabel(false);
    }, 1000);
  };

  return (
    <button
      onClick={onCopy}
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 text-muted-foreground text-xs hover:bg-muted',
        className,
      )}
    >
      <TextMorph as="span">{hasCopyLabel ? 'Copied' : buttonText}</TextMorph>
    </button>
  );
}

export const ButtonCopy = memo(
  ButtonCopyComponent,
  (prevProps, nextProps) => 
    prevProps.text === nextProps.text &&
    prevProps.className === nextProps.className &&
    prevProps.buttonText === nextProps.buttonText
);
