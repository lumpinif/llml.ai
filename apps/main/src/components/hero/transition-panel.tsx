'use client';
import { TransitionPanel } from '@llml/ui/components/transition-panel';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import React, { useState } from 'react';

// Assert that ITEMS will always have at least one item
const HERO_TAB_ITEMS = [
  {
    title: 'Chat',
    subtitle: 'Turn your ideas into structured project docs. ',
    content: (
      <div className="text-pretty text-muted-foreground">
        Supercharge your workflow with cutting-edge tools like{' '}
        <a
          href="https://www.cursor.com"
          className="hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          <code className="rounded bg-muted px-2">Cursor</code>
        </a>{' '}
        /{' '}
        <a
          href="https://codeium.com/windsurf"
          className="hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          <code className="rounded bg-muted px-2">Windsurf</code>
        </a>{' '}
        with wisely generated{' '}
        <Tooltip>
          <TooltipTrigger className="underline decoration-dotted">
            coding context
          </TooltipTrigger>
          <TooltipContent
            side="bottom"
            align="start"
            className="w-ft max-w-md text-pretty border bg-background-subtle text-muted-foreground text-sm shadow-lg"
          >
            This will stop AI hallucinations. such as detailed context about
            your idea, custom
            <code className="mx-1 rounded border bg-muted text-muted-foreground">
              .cursorrules
            </code>
            ,
            <code className="mx-1 rounded border bg-muted text-muted-foreground">
              .windsurfrules
            </code>
            tech stack choices, repository structure, dependencies, code
            patterns, API usage, and relevant documentation snippets, etc. 🤗
          </TooltipContent>
        </Tooltip>
        . It works with all major AI coding tools like V0, Cursor, Windsurf,
        Bolt.new, Loveable, Replit, and more.
      </div>
    ),
  },
  {
    title: 'Crawl URL',
    subtitle: 'Turn any website into a LLM-ready markdown file',
    content: (
      <div className="text-pretty">
        Adding{' '}
        <code className="cursor-default rounded bg-muted px-2 italic">
          llml.ai/*
        </code>{' '}
        before any website to start asking AI questions. Oh, by the way...It's
        also a more generous and FREE{' '}
        <a
          href="https://www.firecrawl.dev/"
          target="_blank"
          rel="noopener noreferrer"
        >
          🔥
          <p className="inline-block font-medium underline-offset-2 transition-all duration-300 ease-out hover:underline">
            Firecrawl
          </p>
        </a>{' '}
        alternative.
      </div>
    ),
  },
] as const;

// Type assertion to ensure non-empty array
type Items = typeof HERO_TAB_ITEMS;
type FirstItem = Items[number];
const DEFAULT_TAB: FirstItem['title'] = HERO_TAB_ITEMS[0].title;

export function TabsTransitionPanel({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeTab, setActiveTab] = useState<FirstItem['title']>(DEFAULT_TAB);
  const activeIndex = HERO_TAB_ITEMS.findIndex(
    (item) => item.title === activeTab,
  );

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex gap-x-2">
        {HERO_TAB_ITEMS.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setActiveTab(item.title)}
            className={`rounded-lg px-3 py-1 font-medium text-sm transition-colors ${
              activeTab === item.title
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div>
        {children}
        <div className="overflow-hidden rounded-xl px-1 pt-4">
          <TransitionPanel
            activeIndex={activeIndex}
            transition={{ duration: 0.15, ease: 'easeInOut' }}
            variants={{
              enter: { opacity: 0, y: -30, filter: 'blur(4px)' },
              center: { opacity: 1, y: 0, filter: 'blur(0px)' },
              exit: { opacity: 0, y: 30, filter: 'blur(4px)' },
            }}
          >
            {HERO_TAB_ITEMS.map((item, index) => (
              <div key={item.title} className="py-2">
                <h3 className="mb-2 font-medium text-zinc-800 dark:text-zinc-100">
                  {item.subtitle}
                </h3>
                <div className="text-zinc-600 dark:text-zinc-400">
                  {item.content}
                </div>
              </div>
            ))}
          </TransitionPanel>
        </div>
      </div>
    </div>
  );
}
