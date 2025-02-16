'use client';
import { TransitionPanel } from '@llml/ui/components/transition-panel';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { Lightbulb } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';

// Assert that ITEMS will always have at least one item
const HERO_TAB_ITEMS = [
  {
    id: 'chat',
    title: 'Chat',
    // subtitle:
    //   'Turn your ideas into structured project docs that can be feed into AI tools. ',
    // content: (
    //   <div className="text-pretty text-muted-foreground">
    //     Supercharge your workflow with cutting-edge tools like{' '}
    //     <a
    //       href="https://www.cursor.com"
    //       className="hover:underline"
    //       target="_blank"
    //       rel="noopener noreferrer"
    //     >
    //       <code className="rounded bg-muted px-2">Cursor</code>
    //     </a>{' '}
    //     /{' '}
    //     <a
    //       href="https://codeium.com/windsurf"
    //       className="hover:underline"
    //       target="_blank"
    //       rel="noopener noreferrer"
    //     >
    //       <code className="rounded bg-muted px-2">Windsurf</code>
    //     </a>{' '}
    //     with wisely generated{' '}
    //     <Tooltip>
    //       <TooltipTrigger className="underline decoration-dotted">
    //         coding context
    //       </TooltipTrigger>
    //       <TooltipContent
    //         side="bottom"
    //         align="start"
    //         className="w-ft max-w-md text-pretty border bg-background-subtle text-muted-foreground text-sm shadow-lg"
    //       >
    //         This will stop AI hallucinations. such as detailed context about
    //         your idea, custom
    //         <code className="mx-1 rounded border bg-muted text-muted-foreground">
    //           .cursorrules
    //         </code>
    //         ,
    //         <code className="mx-1 rounded border bg-muted text-muted-foreground">
    //           .windsurfrules
    //         </code>
    //         tech stack choices, repository structure, dependencies, code
    //         patterns, API usage, and relevant documentation snippets, etc. 🤗
    //       </TooltipContent>
    //     </Tooltip>
    //     . It works with all major AI coding tools like V0, Cursor, Windsurf,
    //     Bolt.new, Loveable, Replit, and more.
    //   </div>
    // ),
    subtitle: 'Turn any website into a LLM-ready markdown file',
    content: (
      <div className="text-pretty">
        Or try adding{' '}
        <code className="cursor-default rounded bg-muted px-2 italic">
          llml.ai/*
        </code>{' '}
        before any website to start asking AI questions. Oh, by the way...It's a
        lighter and FREE{' '}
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
  // {
  //   id: 'crawl',
  //   title: 'URL To Markdown',
  //   subtitle: 'Turn any website into a LLM-ready markdown file',
  //   content: (
  //     <div className="text-pretty">
  //       Or try adding{' '}
  //       <code className="cursor-default rounded bg-muted px-2 italic">
  //         llml.ai/*
  //       </code>{' '}
  //       before any website to start asking AI questions. Oh, by the way...It's a
  //       more generous and FREE{' '}
  //       <a
  //         href="https://www.firecrawl.dev/"
  //         target="_blank"
  //         rel="noopener noreferrer"
  //       >
  //         🔥
  //         <p className="inline-block font-medium underline-offset-2 transition-all duration-300 ease-out hover:underline">
  //           Firecrawl
  //         </p>
  //       </a>{' '}
  //       alternative.
  //     </div>
  //   ),
  // },
  // {
  //   id: 'code',
  //   title: 'Code',
  //   subtitle:
  //     'Turn your ideas into structured project docs that can be feed into AI tools. ',
  //   content: (
  //     <div className="text-pretty text-muted-foreground">
  //       Supercharge your workflow with cutting-edge tools like{' '}
  //       <a
  //         href="https://www.cursor.com"
  //         className="hover:underline"
  //         target="_blank"
  //         rel="noopener noreferrer"
  //       >
  //         <code className="rounded bg-muted px-2">Cursor</code>
  //       </a>{' '}
  //       /{' '}
  //       <a
  //         href="https://codeium.com/windsurf"
  //         className="hover:underline"
  //         target="_blank"
  //         rel="noopener noreferrer"
  //       >
  //         <code className="rounded bg-muted px-2">Windsurf</code>
  //       </a>{' '}
  //       with wisely generated{' '}
  //       <Tooltip>
  //         <TooltipTrigger className="underline decoration-dotted">
  //           coding context
  //         </TooltipTrigger>
  //         <TooltipContent
  //           side="bottom"
  //           align="start"
  //           className="w-ft max-w-md text-pretty border bg-background-subtle text-muted-foreground text-sm shadow-lg"
  //         >
  //           This will stop AI hallucinations. such as detailed context about
  //           your idea, custom
  //           <code className="mx-1 rounded border bg-muted text-muted-foreground">
  //             .cursorrules
  //           </code>
  //           ,
  //           <code className="mx-1 rounded border bg-muted text-muted-foreground">
  //             .windsurfrules
  //           </code>
  //           tech stack choices, repository structure, dependencies, code
  //           patterns, API usage, and relevant documentation snippets, etc. 🤗
  //         </TooltipContent>
  //       </Tooltip>
  //       . It works with all major AI coding tools like V0, Cursor, Windsurf,
  //       Bolt.new, Loveable, Replit, and more.
  //     </div>
  //   ),
  // },
] as const;

// Type assertion to ensure non-empty array
type Items = typeof HERO_TAB_ITEMS;
type FirstItem = Items[number];
const DEFAULT_TAB: FirstItem['id'] = HERO_TAB_ITEMS[0].id;

export function TabsTransitionPanel({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeTab, setActiveTab] = useQueryState(
    'tab',
    parseAsString.withDefault(DEFAULT_TAB),
  );

  const activeIndex = HERO_TAB_ITEMS.findIndex((item) => item.id === activeTab);

  return (
    <div className="flex flex-col gap-y-4">
      {/* <div className="flex gap-x-2">
        {HERO_TAB_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`rounded-lg px-3 py-1 font-medium text-sm transition-colors ${
              activeTab === item.id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            {item.title}
          </button>
        ))}
      </div> */}
      <div>
        {children}
        <div className="overflow-hidden rounded-xl px-1 py-10">
          <TransitionPanel
            activeIndex={activeIndex}
            transition={{ duration: 0.15, ease: 'easeInOut' }}
            variants={{
              enter: { opacity: 0, x: 5, y: -50, filter: 'blur(4px)' },
              center: { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' },
              exit: { opacity: 0, x: 20, y: 50, filter: 'blur(4px)' },
            }}
          >
            {HERO_TAB_ITEMS.map((item) => (
              <div key={item.title} className="py-2">
                <div className="mb-2 flex items-center gap-x-2">
                  <Lightbulb className="size-4 fill-foreground" />
                  <h3 className="font-medium text-foreground">
                    {item.subtitle}
                  </h3>
                </div>
                <div className="text-muted-foreground">{item.content}</div>
              </div>
            ))}
          </TransitionPanel>
        </div>
      </div>
    </div>
  );
}
