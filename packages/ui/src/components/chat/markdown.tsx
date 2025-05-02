import { ButtonCopy } from '@llml/ui/components/chat/button-copy';
import {
  CodeBlock,
  CodeBlockCode,
  CodeBlockGroup,
} from '@llml/ui/components/chat/code-block';
import { WrapCode } from '@llml/ui/components/chat/wrap-code';
import { cn } from '@llml/ui/lib/utils';
import { Check } from 'lucide-react';
import { marked } from 'marked';
import { memo, useId, useMemo, useRef } from 'react';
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

// Create a more efficient cache system with content hashing
// This helps avoid expensive operations when the same content is rendered multiple times
const markdownCache = new Map<
  string,
  {
    blocks: string[];
    renderedOutput?: React.ReactNode;
  }
>();

// Simple hash function for strings
function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash.toString(36);
}

// Limit cache size to prevent memory leaks
function limitCacheSize(cache: Map<string, unknown>, maxSize = 100): void {
  if (cache.size > maxSize) {
    // Remove oldest entries
    const keysToDelete = Array.from(cache.keys()).slice(
      0,
      cache.size - maxSize,
    );
    for (const key of keysToDelete) {
      cache.delete(key);
    }
  }
}

function parseMarkdownIntoBlocks(markdown: string): string[] {
  const hash = hashString(markdown);

  // Check cache first
  const cachedItem = markdownCache.get(hash);
  if (cachedItem?.blocks.length) {
    return cachedItem.blocks;
  }

  // Parse the markdown
  const tokens = marked.lexer(markdown);
  const blocks = tokens.map((token) => token.raw);

  // Store in cache
  markdownCache.set(hash, { blocks });
  limitCacheSize(markdownCache);

  return blocks;
}

function extractLanguage(className?: string): string {
  if (!className) return 'plaintext';
  const match = className?.match(/language-(\w+)/);
  return match ? (match[1] as string) : 'plaintext';
}

// Create components factory function
function createMarkdownComponents(): Partial<Components> {
  return {
    code: ({ node, className, children, ...props }) => {
      const isInline =
        !node?.position?.start.line ||
        node?.position?.start.line === node?.position?.end.line;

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
      const childrenStr = children ? String(children) : '';

      return (
        <CodeBlock className={className}>
          <CodeBlockGroup className="flex h-9 items-center justify-between px-4">
            <div className="py-1 pr-2 font-mono text-muted-foreground text-xs">
              {language}
            </div>
          </CodeBlockGroup>
          <div className="sticky top-16">
            <div className="absolute right-0 bottom-0 flex h-9 items-center pr-1.5">
              <WrapCode buttonText="Wrap" />
              <ButtonCopy
                text={childrenStr}
                copiedIndicator={<Check className="size-4 text-teal-600" />}
              />
            </div>
          </div>
          <CodeBlockCode code={childrenStr} language={language} />
        </CodeBlock>
      );
    },
    pre: ({ children }) => {
      return <>{children}</>;
    },
  };
}

// Memoize the entire ReactMarkdown output for each block
function useMemoizedMarkdown(content: string, components: Partial<Components>) {
  // Simple way to detect if these are our default components
  const hash = hashString(
    content + (Object.keys(components).length === 2 ? 'initial' : 'custom'),
  );

  return useMemo(() => {
    // Check if we have a cached rendered output
    const cachedItem = markdownCache.get(hash);
    if (cachedItem?.renderedOutput) {
      return cachedItem.renderedOutput;
    }

    // Create new rendered output
    const output = (
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={components}>
        {content}
      </ReactMarkdown>
    );

    // Cache the rendered output
    if (cachedItem) {
      cachedItem.renderedOutput = output;
    } else {
      markdownCache.set(hash, { blocks: [], renderedOutput: output });
      limitCacheSize(markdownCache);
    }

    return output;
  }, [content, components, hash]);
}

// Interface for MarkdownBlock props
interface MarkdownBlockProps {
  content: string;
  components: Partial<Components>;
  blockId: string;
  index: number;
}

// Highly optimized MarkdownBlock component
const MemoizedMarkdownBlock = memo(
  function MarkdownBlock({
    content,
    components,
    blockId,
    index,
  }: MarkdownBlockProps) {
    // Use memoized markdown rendering
    const renderedMarkdown = useMemoizedMarkdown(content, components);

    // Create a stable key that doesn't change between renders
    const key = `${blockId}-block-${index}`;

    return (
      <div key={key} className="markdown-block">
        {renderedMarkdown}
      </div>
    );
  },
  function propsAreEqual(
    prevProps: MarkdownBlockProps,
    nextProps: MarkdownBlockProps,
  ) {
    return (
      prevProps.content === nextProps.content &&
      prevProps.components === nextProps.components &&
      prevProps.blockId === nextProps.blockId &&
      prevProps.index === nextProps.index
    );
  },
);

MemoizedMarkdownBlock.displayName = 'MemoizedMarkdownBlock';

// Create a context-free wrapper component to isolate from context changes
const MarkdownRenderer = memo(function MarkdownRenderer({
  children,
  id,
  className,
  components,
}: MarkdownProps) {
  // Create components
  const memoizedComponents = useMemo(
    () => components || createMarkdownComponents(),
    [components],
  );

  const generatedId = useId();
  const blockId = id ?? generatedId;

  // Store blocks in a ref to maintain identity
  const blocksRef = useRef<string[]>([]);

  // Only recompute blocks if children changes
  if (blocksRef.current.length === 0 || children !== blocksRef.current[0]) {
    blocksRef.current = [children, ...parseMarkdownIntoBlocks(children)];
  }

  // Get blocks from ref (first item is the original children for comparison)
  const blocks = blocksRef.current.slice(1);

  // Memoize the entire blocks rendering to prevent unnecessary work
  const renderedBlocks = useMemo(() => {
    return blocks.map((block, index) => (
      <MemoizedMarkdownBlock
        key={`${blockId}-block-${index}`}
        content={block}
        components={memoizedComponents}
        blockId={blockId}
        index={index}
      />
    ));
  }, [blocks, memoizedComponents, blockId]);

  return <div className={className}>{renderedBlocks}</div>;
});

// Memoize the entire Markdown component with a proper comparison function
// This outer wrapper helps isolate from context changes
const Markdown = memo(
  function MarkdownWrapper(props: MarkdownProps) {
    // Simply pass all props to the renderer
    return <MarkdownRenderer {...props} />;
  },
  (prevProps, nextProps) =>
    prevProps.children === nextProps.children &&
    prevProps.className === nextProps.className &&
    prevProps.id === nextProps.id &&
    prevProps.components === nextProps.components,
);

Markdown.displayName = 'Markdown';

export { Markdown };
