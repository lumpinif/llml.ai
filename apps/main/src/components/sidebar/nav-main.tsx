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
  const { state } = useSidebar();
  const router = useRouter();
  const pathname = usePathname();

  const handleNewChat = () => {
    if (pathname === '/') {
      window.location.reload();
    } else {
      router.push('/');
    }
  };

  return (
    <SidebarMenu className="gap-2">
      <SidebarMenuButton
        type="submit"
        className={cn(
          'w-full gap-2 hover:text-primary-foreground active:bg-primary/80 active:text-primary-foreground',
          buttonVariants({
            variant: state === 'collapsed' ? 'outline' : 'outline',
            className: '!h-8',
          }),
        )}
        tooltip={'New chat'}
        onClick={handleNewChat}
      >
        <Sparkles />
        <span className="group-data-[collapsible=icon]:hidden">New chat</span>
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
