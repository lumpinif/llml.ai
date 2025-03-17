import { ChevronRight, File, Folder } from 'lucide-react';
import * as React from 'react';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@llml/ui/components/ui/collapsible';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import {
  ArtifactsSidebar,
  ArtifactsSidebarContent,
  ArtifactsSidebarGroup,
  ArtifactsSidebarGroupContent,
  ArtifactsSidebarGroupLabel,
  ArtifactsSidebarMenu,
  ArtifactsSidebarMenuBadge,
  ArtifactsSidebarMenuButton,
  ArtifactsSidebarMenuItem,
  ArtifactsSidebarMenuSub,
  ArtifactsSidebarRail,
  ArtifactsSidebarTrigger,
} from './artifacts-sidebar';

// This is sample data.
const data = {
  changes: [
    {
      file: 'README.md',
      state: 'M',
    },
    {
      file: 'api/hello/route.ts',
      state: 'U',
    },
    {
      file: 'app/layout.tsx',
      state: 'M',
    },
  ],
  tree: [
    [
      'app',
      [
        'api',
        ['hello', ['route.ts']],
        'page.tsx',
        'layout.tsx',
        ['blog', ['page.tsx']],
      ],
    ],
    [
      'components',
      ['ui', 'button.tsx', 'card.tsx'],
      'header.tsx',
      'footer.tsx',
    ],
    ['lib', ['util.ts']],
    ['public', 'favicon.ico', 'vercel.svg'],
    '.eslintrc.json',
    '.gitignore',
    'next.config.js',
    'tailwind.config.js',
    'package.json',
    'README.md',
  ],
};

export function BrowserSidebar({
  ...props
}: React.ComponentProps<typeof ArtifactsSidebar>) {
  return (
    <ArtifactsSidebar {...props}>
      <ArtifactsSidebarContent className="bg-background">
        <ArtifactsSidebarGroup>
          <ArtifactsSidebarGroupLabel className="flex items-center justify-between pr-0">
            <span className="select-none font-medium text-xs">Browser</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <ArtifactsSidebarTrigger />
              </TooltipTrigger>
              <TooltipContent side="left">
                <span>
                  Close Browser Sidebar{' '}
                  <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                    Ctrl + /
                  </kbd>
                </span>
              </TooltipContent>
            </Tooltip>
          </ArtifactsSidebarGroupLabel>
          <ArtifactsSidebarGroupContent>
            <ArtifactsSidebarMenu>
              {data.changes.map((item, index) => (
                <ArtifactsSidebarMenuItem key={index}>
                  <ArtifactsSidebarMenuButton>
                    <File />
                    {item.file}
                  </ArtifactsSidebarMenuButton>
                  <ArtifactsSidebarMenuBadge>
                    {item.state}
                  </ArtifactsSidebarMenuBadge>
                </ArtifactsSidebarMenuItem>
              ))}
            </ArtifactsSidebarMenu>
          </ArtifactsSidebarGroupContent>
        </ArtifactsSidebarGroup>
        <ArtifactsSidebarGroup>
          <ArtifactsSidebarGroupLabel>Files</ArtifactsSidebarGroupLabel>
          <ArtifactsSidebarGroupContent>
            <ArtifactsSidebarMenu>
              {data.tree.map((item, index) => (
                <Tree key={index} item={item} />
              ))}
            </ArtifactsSidebarMenu>
          </ArtifactsSidebarGroupContent>
        </ArtifactsSidebarGroup>
      </ArtifactsSidebarContent>
      <ArtifactsSidebarRail />
    </ArtifactsSidebar>
  );
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
function Tree({ item }: { item: string | any[] }) {
  const [name, ...items] = Array.isArray(item) ? item : [item];

  if (!items.length) {
    return (
      <ArtifactsSidebarMenuButton
        isActive={name === 'button.tsx'}
        className="data-[active=true]:bg-transparent"
      >
        <File />
        {name}
      </ArtifactsSidebarMenuButton>
    );
  }

  return (
    <ArtifactsSidebarMenuItem>
      <Collapsible
        className="group/collapsible [&[data-state=open]>button>svg:first-child]:rotate-90"
        defaultOpen={name === 'components' || name === 'ui'}
      >
        <CollapsibleTrigger asChild>
          <ArtifactsSidebarMenuButton>
            <ChevronRight className="transition-transform" />
            <Folder />
            {name}
          </ArtifactsSidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ArtifactsSidebarMenuSub>
            {items.map((subItem, index) => (
              <Tree key={index} item={subItem} />
            ))}
          </ArtifactsSidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </ArtifactsSidebarMenuItem>
  );
}
