'use client';

import { TextMorph } from '@llml/ui/components/ui/text-morph';
import { useState } from 'react';

type ButtonCopyProps = {
  code: string;
};

export function ButtonCopy({ code }: ButtonCopyProps) {
  const [hasCopyLabel, setHasCopyLabel] = useState(false);

  const onCopy = () => {
    navigator.clipboard.writeText(code);
    setHasCopyLabel(true);

    setTimeout(() => {
      setHasCopyLabel(false);
    }, 1000);
  };

  return (
    <button
      onClick={onCopy}
      type="button"
      className="inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 text-muted-foreground text-xs hover:bg-muted"
    >
      <TextMorph as="span">{hasCopyLabel ? 'Copied' : 'Copy'}</TextMorph>
    </button>
  );
}
