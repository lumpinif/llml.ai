import Link from 'next/link';
import React, { type FC, memo } from 'react';
import ReactMarkdown, { type Components, type Options } from 'react-markdown';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { CodeHighlight } from './__shiki-highlighter';
import 'katex/dist/katex.min.css';

const components: Partial<Components> = {
  code: ({ node, children, ...props }) => {
    return (
      <div className="border">
        <CodeHighlight {...props}>{children}</CodeHighlight>
      </div>
    );
  },
  pre: ({ children }) => <>{children}</>,
  ol: ({ node, children, ...props }) => {
    return (
      <ol className="ml-4 list-outside list-decimal" {...props}>
        {children}
      </ol>
    );
  },
  li: ({ node, children, ...props }) => {
    return (
      <li className="py-1" {...props}>
        {children}
      </li>
    );
  },
  ul: ({ node, children, ...props }) => {
    return (
      <ul className="ml-4 list-outside list-decimal" {...props}>
        {children}
      </ul>
    );
  },
  strong: ({ node, children, ...props }) => {
    return (
      <span className="font-semibold" {...props}>
        {children}
      </span>
    );
  },
  a: ({ node, children, ...props }) => {
    return (
      <Link
        href={props.href || ''}
        className="text-blue-500 hover:underline"
        target="_blank"
        rel="noreferrer"
        {...props}
      >
        {children}
      </Link>
    );
  },
  h1: ({ node, children, ...props }) => {
    return (
      <h1 className="mt-6 mb-2 font-semibold text-3xl" {...props}>
        {children}
      </h1>
    );
  },
  h2: ({ node, children, ...props }) => {
    return (
      <h2 className="mt-6 mb-2 font-semibold text-2xl" {...props}>
        {children}
      </h2>
    );
  },
  h3: ({ node, children, ...props }) => {
    return (
      <h3 className="mt-6 mb-2 font-semibold text-xl" {...props}>
        {children}
      </h3>
    );
  },
  h4: ({ node, children, ...props }) => {
    return (
      <h4 className="mt-6 mb-2 font-semibold text-lg" {...props}>
        {children}
      </h4>
    );
  },
  h5: ({ node, children, ...props }) => {
    return (
      <h5 className="mt-6 mb-2 font-semibold text-base" {...props}>
        {children}
      </h5>
    );
  },
  h6: ({ node, children, ...props }) => {
    return (
      <h6 className="mt-6 mb-2 font-semibold text-sm" {...props}>
        {children}
      </h6>
    );
  },
};

const PureMarkdown: FC<Options> = ({ ...props }) => {
  const remarkPlugins = [remarkGfm, remarkMath, ...(props.remarkPlugins || [])];

  // Flatten nested rehype plugins and combine with external links
  const rehypePlugins = [
    ...(props.rehypePlugins || []).flat(),
    [rehypeRaw],
    [rehypeKatex],
    [rehypeExternalLinks, { target: '_blank' }],
  ];

  return (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      components={{ ...components, ...props.components }}
      {...props}
    >
      {props.children}
    </ReactMarkdown>
  );
};

export const MemoizedReactMarkdown: FC<Options> = memo(
  PureMarkdown,
  (prevProps, nextProps) =>
    prevProps.children === nextProps.children &&
    prevProps.className === nextProps.className &&
    prevProps.remarkPlugins?.length === nextProps.remarkPlugins?.length &&
    prevProps.rehypePlugins?.length === nextProps.rehypePlugins?.length &&
    prevProps.components === nextProps.components,
);
