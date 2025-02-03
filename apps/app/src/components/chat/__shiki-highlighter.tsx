import type { ReactNode } from 'react';
import ShikiHighlighter, { isInlineCode, type Element } from 'react-shiki';

interface CodeHighlightProps {
  className?: string | undefined;
  children?: ReactNode | undefined;
  node?: Element | undefined;
}

export const CodeHighlight = ({
  className,
  children,
  node,
  ...props
}: CodeHighlightProps) => {
  const match = className?.match(/language-(\w+)/);
  const language = match ? match[1] : undefined;

  const isInline: boolean | undefined = node ? isInlineCode(node) : undefined;

  return !isInline ? (
    <div className="not-prose relative mx-auto max-w-xl overflow-hidden border py-2">
      <div className="absolute top-0 right-0 z-10 flex h-6 w-full items-center justify-between px-2">
        <div className="text-muted-foreground text-xs">{language}</div>
      </div>
      <ShikiHighlighter
        as={'pre'}
        theme={'github-dark'}
        language={language}
        addDefaultStyles={false}
        showLanguage={false}
        className="container font-mono text-foreground text-sm"
        {...props}
      >
        {String(children)}
      </ShikiHighlighter>
    </div>
  ) : (
    <code className={className} {...props}>
      {children}
    </code>
  );
};
