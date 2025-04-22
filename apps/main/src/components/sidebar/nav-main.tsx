'use client';
import { buttonVariants } from '@llml/ui/components/ui/button';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@llml/ui/components/ui/sidebar';
import { cn } from '@llml/ui/lib/utils';
import { type LucideIcon, PanelLeft, SquarePen } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon: LucideIcon;
    isActive?: boolean;
  }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { state, open, toggleSidebar } = useSidebar();

  const handleNewChat = () => {
    if (pathname === '/') {
      window.location.reload();
    } else {
      router.push('/');
    }
  };

  return (
    <SidebarMenu className="gap-2">
      {!open && state === 'collapsed' && (
        <SidebarMenuButton
          type="submit"
          className={cn(
            'w-full gap-2 border-none hover:text-primary-foreground active:bg-primary/80 active:text-primary-foreground',
            buttonVariants({
              variant: state === 'collapsed' ? 'outline' : 'outline',
              className: cn(
                '!h-8',
                state === 'collapsed' && 'bg-sidebar-background shadow-none',
              ),
            }),
          )}
          tooltip={{
            children: (
              <span>
                Toggle Sidebar{' '}
                <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                  Ctrl + Space
                </kbd>
              </span>
            ),
          }}
          onClick={toggleSidebar}
        >
          <PanelLeft />
        </SidebarMenuButton>
      )}
      <SidebarMenuButton
        type="submit"
        className={cn(
          'w-full gap-2 hover:text-primary-foreground active:bg-primary/80 active:text-primary-foreground',
          state === 'collapsed' && 'border-none',
          buttonVariants({
            variant: state === 'collapsed' ? 'outline' : 'outline',
            className: cn(
              '!h-8',
              state === 'collapsed' && 'bg-sidebar-background shadow-none',
            ),
          }),
        )}
        tooltip={'New Chat'}
        onClick={handleNewChat}
      >
        {state === 'collapsed' && <SquarePen />}
        <span className="group-data-[collapsible=icon]:hidden">New Chat</span>
      </SidebarMenuButton>
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton
            asChild
            isActive={item.isActive}
            tooltip={item.title}
          >
            <Link href={item.url}>
              <item.icon />
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
