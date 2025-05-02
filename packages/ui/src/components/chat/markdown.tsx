import { ButtonCopy } from '@llml/ui/components/chat/button-copy';
import {
  CodeBlock,
  CodeBlockCode,
  CodeBlockGroup,
} from '@llml/ui/components/chat/code-block';
import { cn } from '@llml/ui/lib/utils';
import { marked } from 'marked';
import { memo, useId, useMemo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

export type MarkdownProps = {
  children: string;
  id?: string;
  className?: string;
  components?: Partial<Components>;
};

// Memoize the remarkGfm plugin to prevent it from being recreated on every render
const REMARK_PLUGINS = [remarkGfm];

// Optimize markdown parsing by caching results
const markdownBlockCache = new Map<string, string[]>();

function parseMarkdownIntoBlocks(markdown: string): string[] {
  // Check if we've already parsed this markdown
  const cachedBlocks = markdownBlockCache.get(markdown);
  if (cachedBlocks) {
    return cachedBlocks;
  }

  // Parse the markdown and cache the result
  const tokens = marked.lexer(markdown);
  const blocks = tokens.map((token) => token.raw);

  // Store in cache (limit cache size to prevent memory leaks)
  if (markdownBlockCache.size > 100) {
    // Remove oldest entry if cache gets too large
    const firstKey = markdownBlockCache.keys().next().value;
    if (firstKey) {
      markdownBlockCache.delete(firstKey);
    }
  }
  markdownBlockCache.set(markdown, blocks);

  return blocks;
}

function extractLanguage(className?: string): string {
  if (!className) return 'plaintext';
  const match = className?.match(/language-(\w+)/);
  return match ? (match[1] as string) : 'plaintext';
}

const INITIAL_COMPONENTS: Partial<Components> = {
  code: function CodeComponent({ className, children, ...props }) {
    const isInline =
      !props.node?.position?.start.line ||
      props.node?.position?.start.line === props.node?.position?.end.line;

    if (isInline) {
      return (
        <span
          className={cn(
            'rounded-sm bg-primary-foreground px-1 font-mono text-sm',
            className,
          )}
          {...props}
        >
          {children}
        </span>
      );
    }

    const language = extractLanguage(className);

    return (
      <CodeBlock className={className}>
        <CodeBlockGroup className="flex h-9 items-center justify-between px-4">
          <div className="py-1 pr-2 font-mono text-muted-foreground text-xs">
            {language}
          </div>
        </CodeBlockGroup>
        <div className="sticky top-16">
          <div className="absolute right-0 bottom-0 flex h-9 items-center pr-1.5">
            <ButtonCopy text={children as string} />
          </div>
        </div>
        <CodeBlockCode code={children as string} language={language} />
      </CodeBlock>
    );
  },
  pre: function PreComponent({ children }) {
    return <>{children}</>;
  },
};

// Memoize the MarkdownBlock component with a strict equality check
const MemoizedMarkdownBlock = memo(
  function MarkdownBlock({
    content,
    components = INITIAL_COMPONENTS,
  }: {
    content: string;
    components?: Partial<Components>;
  }) {
    // Use the memoized remarkPlugins array
    return (
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={components}>
        {content}
      </ReactMarkdown>
    );
  },
  function propsAreEqual(prevProps, nextProps) {
    return (
      prevProps.content === nextProps.content &&
      prevProps.components === nextProps.components
    );
  },
);

MemoizedMarkdownBlock.displayName = 'MemoizedMarkdownBlock';

function MarkdownComponent({
  children,
  id,
  className,
  components = INITIAL_COMPONENTS,
}: MarkdownProps) {
  const generatedId = useId();
  const blockId = id ?? generatedId;

  // Memoize the parsed blocks to prevent re-parsing on every render
  const blocks = useMemo(() => parseMarkdownIntoBlocks(children), [children]);

  // Memoize the components prop to maintain reference stability
  const memoizedComponents = useMemo(
    () => (components === INITIAL_COMPONENTS ? INITIAL_COMPONENTS : components),
    [components],
  );

  return (
    <div className={className}>
      {blocks.map((block, index) => (
        <MemoizedMarkdownBlock
          key={`${blockId}-block-${index}`}
          content={block}
          components={memoizedComponents}
        />
      ))}
    </div>
  );
}

// Memoize the entire Markdown component with a proper comparison function
const Markdown = memo(
  MarkdownComponent,
  (prevProps, nextProps) =>
    prevProps.children === nextProps.children &&
    prevProps.className === nextProps.className &&
    prevProps.id === nextProps.id &&
    prevProps.components === nextProps.components,
);

Markdown.displayName = 'Markdown';

export { Markdown };
