import { cn } from '@llml/ui/lib/utils';
import { marked } from 'marked';
import type * as React from 'react';
import { Suspense, isValidElement, memo, useMemo } from 'react';
import ReactMarkdown, { type Components, type Options } from 'react-markdown';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import type { BundledLanguage } from 'shiki/bundle/web';

import { bundledLanguages } from 'shiki';
import { CodeCopyButton } from './code-copy-button';
import { HighlightedCode } from './highlighted-code';

const DEFAULT_PRE_BLOCK_CLASS =
  'my-4 overflow-x-auto w-fit rounded-xl bg-zinc-950 text-zinc-50 dark:bg-zinc-900 border border-border p-4 text-base 4xl:text-lg';

const extractTextContent = (node: React.ReactNode): string => {
  if (typeof node === 'string') {
    return node;
  }
  if (Array.isArray(node)) {
    return node.map(extractTextContent).join('');
  }
  if (isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractTextContent(node.props.children);
  }
  return '';
};

interface HighlightedPreProps extends React.HTMLAttributes<HTMLPreElement> {
  language: string;
}

const HighlightedPre = memo(
  ({ children, className, language, ...props }: HighlightedPreProps) => {
    const code = extractTextContent(children);

    if (!(language in bundledLanguages)) {
      return (
        <pre {...props} className={cn(DEFAULT_PRE_BLOCK_CLASS, className)}>
          <code className="whitespace-pre-wrap">{children}</code>
        </pre>
      );
    }

    return (
      <div className="group w-fit overflow-hidden rounded-xl border border-border bg-background shadow-sm">
        <span className="dark:!bg-background !bg-primary flex w-full items-center justify-between border-muted-foreground/80 border-b p-1 dark:border-muted">
          <div className="rounded px-2 4xl:text-sm text-muted-foreground text-xs">
            {language}
          </div>
          <CodeCopyButton
            code={code}
            className="text-muted-foreground transition-opacity ease-out group-hover:opacity-100 data-[copied=true]:text-primary-foreground data-[copied=false]:opacity-0 data-[copied=true]:opacity-100 dark:data-[copied=true]:text-foreground"
          />
        </span>
        <HighlightedCode
          code={code}
          language={language as BundledLanguage}
          className={cn(
            'dark:!bg-background !bg-primary w-fit overflow-x-auto p-4 text-foreground',
            className,
          )}
          {...props}
        />
      </div>
    );
  },
);

HighlightedPre.displayName = 'HighlightedPre';

interface CodeBlockProps extends React.HTMLAttributes<HTMLPreElement> {
  language: string;
}

const CodeBlock = ({
  children,
  language,
  className,
  ...props
}: CodeBlockProps) => {
  return (
    <Suspense
      fallback={
        <pre {...props} className={cn(DEFAULT_PRE_BLOCK_CLASS, className)}>
          <code className="whitespace-pre-wrap">{children}</code>
        </pre>
      }
    >
      <HighlightedPre language={language} {...props}>
        {children}
      </HighlightedPre>
    </Suspense>
  );
};

CodeBlock.displayName = 'CodeBlock';

const components: Partial<Components> = {
  h1: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1 className="mb-1 scroll-m-20 font-bold 4xl:text-5xl text-4xl" {...props}>
      {children}
    </h1>
  ),
  h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      // biome-ignore lint/nursery/useSortedClasses: <explanation>
      className="mt-8 scroll-m-20 pb-2 font-semibold text-2xl 4xl:text-4xl tracking-tight first:mt-0"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      className="mt-4 scroll-m-20 font-semibold 4xl:text-3xl text-xl tracking-tight"
      {...props}
    >
      {children}
    </h3>
  ),
  h4: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h4
      className="mt-4 scroll-m-20 font-semibold 4xl:text-2xl text-lg tracking-tight"
      {...props}
    >
      {children}
    </h4>
  ),
  h5: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h5
      className="mt-4 scroll-m-20 font-semibold 4xl:text-xl text-lg tracking-tight"
      {...props}
    >
      {children}
    </h5>
  ),
  h6: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h6
      className="mt-4 scroll-m-20 font-semibold 4xl:text-lg text-base tracking-tight"
      {...props}
    >
      {children}
    </h6>
  ),
  p: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p
      className="4xl:text-lg text-base 4xl:leading-8 leading-7 tracking-wide [&:not(:first-child)]:mt-4"
      {...props}
    >
      {children}
    </p>
  ),
  strong: ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => (
    <span className="4xl:font-bold font-semibold" {...props}>
      {children}
    </span>
  ),
  a: ({
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      className="4xl:font-bold font-medium underline underline-offset-4 transition-opacity duration-200 ease-out hover:opacity-80"
      target="_blank"
      rel="noreferrer"
      {...props}
    >
      {children}
    </a>
  ),
  ol: ({ children, ...props }: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="my-4 ml-6 list-decimal" {...props}>
      {children}
    </ol>
  ),
  ul: ({ children, ...props }: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="my-4 ml-6 list-disc" {...props}>
      {children}
    </ul>
  ),
  li: ({ children, ...props }: React.LiHTMLAttributes<HTMLLIElement>) => (
    <li className="mt-2" {...props}>
      {children}
    </li>
  ),
  blockquote: ({
    children,
    ...props
  }: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote className="mt-4 border-l-2 pl-6 italic" {...props}>
      {children}
    </blockquote>
  ),
  hr: (props: React.HTMLAttributes<HTMLHRElement>) => (
    <hr className="my-4 md:my-8" {...props} />
  ),
  table: ({ children, ...props }: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="my-6 w-full overflow-y-auto">
      <table
        className="relative w-full overflow-hidden border-none 4xl:text-base text-sm 4xl:leading-8 leading-7 tracking-wide [&:not(:first-child)]:mt-4"
        {...props}
      >
        {children}
      </table>
    </div>
  ),
  tr: ({ children, ...props }: React.HTMLAttributes<HTMLTableRowElement>) => (
    <tr className="m-0 border-b last:border-b-none" {...props}>
      {children}
    </tr>
  ),
  th: ({ children, ...props }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <th
      className="px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ children, ...props }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td
      className="px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right"
      {...props}
    >
      {children}
    </td>
  ),
  img: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // biome-ignore lint/a11y/useAltText: alt is not required
    <img className="rounded-md" alt={alt} {...props} />
  ),
  code: ({ children, node, className, ...props }) => {
    const match = /language-(\w+)/.exec(className || '');
    if (match) {
      return (
        <CodeBlock
          language={match[1] as string}
          className={className}
          {...props}
        >
          {children}
        </CodeBlock>
      );
    }
    return (
      <code
        className={cn(
          'mx-[0.1rem] rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono 4xl:text-base text-sm',
          className,
        )}
        {...props}
      >
        {children}
      </code>
    );
  },
  pre: ({ children }) => <>{children}</>,
};

function parseMarkdownIntoBlocks(markdown: string): string[] {
  if (!markdown) {
    return [];
  }
  const tokens = marked.lexer(markdown);
  return tokens.map((token) => token.raw);
}

interface MarkdownBlockProps extends Options {
  content: string;
  className?: string;
}

const MemoizedMarkdownBlock = memo(
  ({ content, className, ...props }: MarkdownBlockProps) => {
    const remarkPlugins = [
      remarkGfm,
      remarkMath,
      ...(props.remarkPlugins || []),
    ];

    // Flatten nested rehype plugins and combine with external links
    const rehypePlugins = [
      ...(props.rehypePlugins || []).flat(),
      // [rehypeRaw],
      [rehypeKatex],
      [rehypeExternalLinks, { target: '_blank' }],
    ];

    return (
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={components}
        className={className}
      >
        {content}
      </ReactMarkdown>
    );
  },
  (prevProps, nextProps) => {
    if (prevProps.content !== nextProps.content) {
      return false;
    }
    return true;
  },
);

MemoizedMarkdownBlock.displayName = 'MemoizedMarkdownBlock';

interface MarkdownContentProps extends Options {
  content: string;
  id: string;
  className?: string;
}

export const MarkdownContent = memo(
  ({ content, id, className, ...props }: MarkdownContentProps) => {
    const blocks = useMemo(
      () => parseMarkdownIntoBlocks(content || ''),
      [content],
    );

    return blocks.map((block, index) => (
      <MemoizedMarkdownBlock
        content={block}
        className={className}
        key={`${id}-block_${
          // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
          index
        }`}
        {...props}
      />
    ));
  },
);

MarkdownContent.displayName = 'MarkdownContent';
