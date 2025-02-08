import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@llml/ui/components/ui/sidebar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { Command } from 'lucide-react';
import Link from 'next/link';

export function NavHeader() {
  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            size="lg"
            className="hover:bg-sidebar-background active:bg-sidebar-background data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <div className="flex w-full items-center justify-between">
              <Link
                href="/"
                className="flex w-fit items-center gap-2 hover:cursor-pointer"
              >
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg">
                  <Command className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">llml.ai</span>
                </div>
              </Link>
              <Tooltip>
                <TooltipTrigger asChild>
                  <SidebarTrigger className="translate-x-3 text-muted-foreground hover:bg-sidebar-background" />
                </TooltipTrigger>
                <TooltipContent side="right">
                  <span>
                    Toggle Sidebar{' '}
                    <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                      Ctrl
                    </kbd>{' '}
                    <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                      Space
                    </kbd>
                  </span>
                </TooltipContent>
              </Tooltip>
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  );
}
