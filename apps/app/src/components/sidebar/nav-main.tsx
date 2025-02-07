'use client';

import { generateUUID } from '@/lib/ai/id-generator';
import { Button } from '@llml/ui/components/ui/button';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@llml/ui/components/ui/sidebar';
import { type LucideIcon, Sparkles } from 'lucide-react';
import Form from 'next/form';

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
  return (
    <SidebarMenu className="gap-2">
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton asChild isActive={item.isActive}>
            <a href={item.url}>
              <item.icon />
              <span>{item.title}</span>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
      <Form action={`/`}>
        <Button type="submit" className="w-full gap-2">
          <Sparkles />
          <span>New chat</span>
        </Button>
      </Form>
    </SidebarMenu>
  );
}
