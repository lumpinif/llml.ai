'use client';
import { buttonVariants } from '@llml/ui/components/ui/button';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@llml/ui/components/ui/sidebar';
import { cn } from '@llml/ui/lib/utils';
import { type LucideIcon, Sparkles } from 'lucide-react';
import Form from 'next/form';
import Link from 'next/link';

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
  const { state } = useSidebar();
  return (
    <SidebarMenu className="gap-2">
      {/* <Form action={`/crawl`}>
        <SidebarMenuButton
          type="submit"
          size={'lg'}
          variant={'default'}
          className={cn(
            'w-full gap-2 border hover:text-primary-foreground active:bg-primary/80 active:text-primary-foreground',
            buttonVariants({ variant: 'default' }),
          )}
          tooltip={'AI Crawler'}
        >
          <ScanSearch />
          <span className="group-data-[collapsible=icon]:hidden">
            AI Crawler
          </span>
        </SidebarMenuButton>
      </Form> */}
      <Form action={`/`}>
        <SidebarMenuButton
          type="submit"
          variant={'outline'}
          className={cn(
            'w-full gap-2 hover:text-primary-foreground active:bg-primary/80 active:text-primary-foreground',
            buttonVariants({
              variant: state === 'collapsed' ? 'outline' : 'default',
              className: '!h-8',
            }),
          )}
          tooltip={'New chat'}
        >
          <Sparkles />
          <span className="group-data-[collapsible=icon]:hidden">New chat</span>
        </SidebarMenuButton>
      </Form>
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
