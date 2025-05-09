import type { UIMessage } from 'ai';
import React, { useState } from 'react';
import { MessageAssistant } from './message-assistant';
import { MessageUser } from './message-user';

type MessageProps = {
  id: string;
  isLast?: boolean;
  children: string;
  onReload: () => void;
  variant: UIMessage['role'];
  parts?: UIMessage['parts'];
  hasScrollAnchor?: boolean;
  onDelete?: (id: string) => void;
  onEdit?: (id: string, newText: string) => void;
  attachments?: UIMessage['experimental_attachments'];
};

export function Message({
  id,
  parts,
  isLast,
  variant,
  children,
  onReload,
  attachments,
  hasScrollAnchor,
}: MessageProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 500);
  };

  if (variant === 'user') {
    return (
      <MessageUser
        children={children}
        copied={copied}
        copyToClipboard={copyToClipboard}
        onReload={onReload}
        id={id}
        hasScrollAnchor={hasScrollAnchor}
        attachments={attachments}
      />
    );
  }

  if (variant === 'assistant') {
    return (
      <MessageAssistant
        children={children}
        copied={copied}
        copyToClipboard={copyToClipboard}
        onReload={onReload}
        isLast={isLast}
        hasScrollAnchor={hasScrollAnchor}
        parts={parts}
      />
    );
  }

  return null;
}
