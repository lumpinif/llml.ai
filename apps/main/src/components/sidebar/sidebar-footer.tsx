'use client';

import type { Profile } from '@llml/supabase/types';
import { BorderTrail } from '@llml/ui/components/border-trail';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@llml/ui/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@llml/ui/components/ui/dropdown-menu';
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@llml/ui/components/ui/sidebar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogInIcon,
  Settings,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { LogOut } from '../auth/log-out';
import { SidebarOptInCard } from './nav-opt-in-card';
interface SidebarFooterProps {
  user_profile: Profile | null;
}

export function SidebarFooterComponent({ user_profile }: SidebarFooterProps) {
  if (!user_profile) {
    return (
      <>
        <SidebarFooter className="group-data-[state=expanded]:hidden">
          <SidebarMenu>
            <SidebarMenuItem>
              <Tooltip>
                <TooltipTrigger asChild>
                  <SidebarMenuButton size="lg" asChild>
                    <Link href="/login" className="border hover:cursor-pointer">
                      <div className="flex aspect-square size-8 items-center justify-center rounded-lg text-foreground">
                        <LogInIcon className="size-4" />
                      </div>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">
                          Login Here
                        </span>
                      </div>
                      <BorderTrail
                        className="group-data-[collapsible=icon]:hidden"
                        size={0}
                        style={{
                          boxShadow:
                            '0px 0px 35px 15px hsl(var(--foreground)/48%), 0 0 30px 20px hsl(var(--foreground)/48%), 0 0 30px 15px hsl(var(--foreground)/48%)',
                        }}
                      />
                    </Link>
                  </SidebarMenuButton>
                </TooltipTrigger>
                <TooltipContent align="start" side="right">
                  Login Here
                </TooltipContent>
              </Tooltip>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarFooter className="group-data-[collapsible=icon]:hidden">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarOptInCard />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </>
    );
  }

  return (
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="ring-0 ring-transparent data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="size-8 rounded-lg">
                  <AvatarImage
                    src={user_profile?.avatar_url ?? undefined}
                    alt={user_profile?.username as string}
                  />
                  <AvatarFallback className="rounded-lg">
                    {user_profile?.username?.slice(0, 2).toUpperCase() ||
                      user_profile?.email?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    {user_profile?.full_name ?? user_profile?.username}
                  </span>
                  <span className="truncate text-xs">
                    {user_profile?.email}
                  </span>
                </div>
                <ChevronsUpDown className="ml-auto size-4" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg bg-background-subtle"
              side="bottom"
              align="start"
              sideOffset={10}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="size-8 rounded-lg">
                    <AvatarImage
                      src={user_profile?.avatar_url ?? undefined}
                      alt={user_profile?.username as string}
                    />
                    <AvatarFallback className="rounded-lg">
                      {user_profile?.username?.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {user_profile?.full_name ?? user_profile?.username}
                    </span>
                    <span className="truncate text-xs">
                      {user_profile?.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem asChild>
                  <Link href="/pricing">
                    <Sparkles />
                    Upgrade to Pro
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              {/* <DropdownMenuGroup>
                <DropdownMenuItem>
                  <BadgeCheck />
                  Account
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <CreditCard />
                  Billing
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Bell />
                  Notifications
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <Settings />
                    Preferences
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuGroup>
              <DropdownMenuSeparator /> */}
              <LogOut variant="dropdownItem" />
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}
