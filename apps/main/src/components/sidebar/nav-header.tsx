import { LLMLLogo } from '@llml/ui/components/llml-logo';
import { Badge } from '@llml/ui/components/ui/badge';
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
import { useIsMobile } from '@llml/ui/hooks/use-mobile';
import { Zap } from 'lucide-react';
import Link from 'next/link';

export function NavHeader() {
  const isMobile = useIsMobile();
  return (
    <>
      <SidebarMenu className="my-2">
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            tooltip={
              !isMobile
                ? {
                    children: (
                      <span>
                        Toggle Sidebar{' '}
                        <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                          Ctrl
                        </kbd>{' '}
                        <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                          Space
                        </kbd>
                      </span>
                    ),
                  }
                : undefined
            }
            className="group-data-[collapsible=icon]:!p-0 px-0 hover:bg-sidebar-background active:bg-sidebar-background data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <div className="flex w-full items-end justify-between">
              <Link
                href="/"
                className="flex w-fit items-end gap-2 hover:cursor-pointer"
              >
                <LLMLLogo className="ml-1 size-6" />
                <div className="grid flex-1 text-left text-sm">
                  <span className="truncate font-semibold">llml.ai </span>
                </div>
              </Link>
              <Badge className="mr-auto gap-1" variant={'outline'}>
                <Zap
                  className="-ms-0.5 opacity-60"
                  size={12}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                Developing
              </Badge>
              <Tooltip>
                <TooltipTrigger asChild>
                  <SidebarTrigger className="text-muted-foreground hover:bg-sidebar-background" />
                </TooltipTrigger>
                {!isMobile && (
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
                )}
              </Tooltip>
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  );
}
