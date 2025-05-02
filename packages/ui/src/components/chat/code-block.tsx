'use client';

import { cn } from '@llml/ui/lib/utils';
import { useTheme } from 'next-themes';
import React, { memo, useEffect, useMemo, useState } from 'react';
import { codeToHtml } from 'shiki';
import { useCodeWrapping } from './code-wrapping-state';

export type CodeBlockProps = {
  children?: React.ReactNode;
  className?: string;
} & React.HTMLProps<HTMLDivElement>;

// Memoize the CodeBlock component to prevent unnecessary re-renders
const CodeBlock = memo(function CodeBlock({
  children,
  className,
  ...props
}: CodeBlockProps) {
  // Memoize the className concatenation to avoid recalculating on every render
  const combinedClassName = useMemo(
    () =>
      cn(
        'not-prose flex w-full flex-col overflow-clip border',
        'my-2 rounded-xl border-border bg-card text-card-foreground',
        className,
      ),
    [className],
  );

  return (
    <div className={combinedClassName} {...props}>
      {children}
    </div>
  );
});

CodeBlock.displayName = 'CodeBlock';

export type CodeBlockCodeProps = {
  code: string;
  language?: string;
  theme?: string;
  className?: string;
  wrap?: boolean;
} & Omit<React.HTMLProps<HTMLDivElement>, 'wrap'>;

// Cache for highlighted code to prevent duplicate processing
const highlightCache = new Map<string, string>();

// Memoize the CodeBlockCode component to prevent unnecessary re-renders
const CodeBlockCode = memo(function CodeBlockCode({
  code,
  language = 'tsx',
  theme = 'github-light',
  className,
  wrap,
  ...props
}: CodeBlockCodeProps) {
  const { theme: appTheme } = useTheme();
  const [highlightedHtml, setHighlightedHtml] = useState<string | null>(null);

  // Use the shared code wrapping state with prop override capability
  const globalWrapping = useCodeWrapping();
  // Allow prop to override global setting if explicitly provided
  const shouldWrap = wrap !== undefined ? wrap : globalWrapping;

  // Create a cache key based on the inputs that affect the highlighted output
  const cacheKey = useMemo(
    () =>
      `${code}:${language}:${appTheme === 'dark' ? 'dark-plus' : 'github-light'}`,
    [code, language, appTheme],
  );

  // Memoize the className concatenation
  const combinedClassName = useMemo(
    () =>
      cn(
        'w-full overflow-x-auto text-[14px] [&>pre]:px-4 [&>pre]:py-4',
        shouldWrap ? '[&>pre]:whitespace-pre-wrap [&>pre]:break-words' : '',
        className,
      ),
    [className, shouldWrap],
  );

  // Highlight code with proper error handling and caching
  useEffect(() => {
    async function highlight() {
      try {
        // Check cache first
        if (highlightCache.has(cacheKey)) {
          setHighlightedHtml(highlightCache.get(cacheKey) || null);
          return;
        }

        // Ensure code is a string
        const codeStr = typeof code === 'string' ? code : String(code || '');

        const html = await codeToHtml(codeStr, {
          lang: language || 'plaintext',
          theme: appTheme === 'dark' ? 'dark-plus' : 'github-light',
        });

        // Store in cache
        highlightCache.set(cacheKey, html);

        // Only update state if the component is still mounted with the same inputs
        setHighlightedHtml(html);
      } catch (err) {
        console.error('Error highlighting code:', err);
        // Fall back to plain text rendering
        setHighlightedHtml(null);
      }
    }

    highlight();

    // Limit cache size to prevent memory leaks
    if (highlightCache.size > 100) {
      const keysToDelete = Array.from(highlightCache.keys()).slice(
        0,
        highlightCache.size - 50,
      );
      for (const key of keysToDelete) {
        highlightCache.delete(key);
      }
    }
  }, [cacheKey, code, language, appTheme]);

  // Ensure code is a string for the fallback rendering
  const safeCode = useMemo(
    () => (typeof code === 'string' ? code : String(code || '')),
    [code],
  );

  // Render the highlighted code or fallback to plain text
  if (highlightedHtml) {
    return (
      <div
        className={combinedClassName}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Required for syntax highlighting
        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        {...props}
      />
    );
  }

  return (
    <div className={combinedClassName} {...props}>
      <pre
        className={shouldWrap ? 'whitespace-pre-wrap break-words' : undefined}
      >
        <code>{safeCode}</code>
      </pre>
    </div>
  );
});

CodeBlockCode.displayName = 'CodeBlockCode';

export type CodeBlockGroupProps = React.HTMLAttributes<HTMLDivElement>;

// Memoize the CodeBlockGroup component to prevent unnecessary re-renders
const CodeBlockGroup = memo(function CodeBlockGroup({
  children,
  className,
  ...props
}: CodeBlockGroupProps) {
  // Memoize the className concatenation
  const combinedClassName = useMemo(
    () => cn('flex items-center justify-between', className),
    [className],
  );

  return (
    <div className={combinedClassName} {...props}>
      {children}
    </div>
  );
});

CodeBlockGroup.displayName = 'CodeBlockGroup';

export { CodeBlockGroup, CodeBlockCode, CodeBlock };
