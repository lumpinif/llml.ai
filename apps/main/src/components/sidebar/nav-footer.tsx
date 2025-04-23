'use client';

import type { UserProfileWithActiveSub } from '@llml/supabase/types';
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@llml/ui/components/ui/dropdown-menu';
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@llml/ui/components/ui/sidebar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { useOptInCards } from '@llml/ui/hooks/opt-in-cards-provider';
import { cn } from '@llml/ui/lib/utils';
import { ChevronsUpDown, Settings, Sparkles, User } from 'lucide-react';
import Link from 'next/link';
import { LogOutButton } from '../auth/log-out-button';
import { AuthOptInCard } from '../opt-in-card/auth-opt-in-card';
import { usePreferencesDialog } from '../preferences/preferences-dialog-provider';

interface NavFooterProps {
  userProfileWithActiveSub: UserProfileWithActiveSub | null;
  className?: string;
}

export function PreferenceDialogButton({ isOpen }: { isOpen: boolean }) {
  const { openDialog } = usePreferencesDialog();

  return (
    <SidebarMenuItem className="space-y-2">
      <Tooltip>
        <TooltipTrigger asChild>
          <SidebarMenuButton size="lg" asChild>
            <button
              type="button"
              onClick={() => openDialog()}
              className="border-none hover:cursor-pointer group-data-[state=collapsed]:rounded-full"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg text-foreground">
                <Settings className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Open Preferences</span>
              </div>
            </button>
          </SidebarMenuButton>
        </TooltipTrigger>
        {!isOpen && (
          <TooltipContent align="center" side="right">
            <span>
              Open Preferences{' '}
              <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                Ctrl + k
              </kbd>
            </span>
          </TooltipContent>
        )}
      </Tooltip>
    </SidebarMenuItem>
  );
}

export function NavFooter({
  userProfileWithActiveSub,
  className,
}: NavFooterProps) {
  const { open, isMobile } = useSidebar();
  const { openDialog } = usePreferencesDialog();
  const user_profile = userProfileWithActiveSub;
  const { isAuthCardClosed: isCardClosed } = useOptInCards();

  if (!user_profile) {
    return (
      <>
        {/* Always show login button, but hide it when sidebar is expanded and card is visible */}
        <SidebarFooter
          className={cn(
            className,
            isCardClosed ? '' : 'group-data-[state=expanded]:hidden',
          )}
        >
          <SidebarMenu>
            <PreferenceDialogButton isOpen={open} />
            <SidebarMenuItem className="space-y-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <SidebarMenuButton size="lg" asChild>
                    <Link
                      href="/login"
                      className="border transition-colors duration-200 ease-out hover:cursor-pointer group-data-[state=collapsed]:bg-accent"
                    >
                      <div className="flex aspect-square size-8 items-center justify-center rounded-lg text-foreground">
                        <User className="size-4" />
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
                {!open && (
                  <TooltipContent align="center" side="right">
                    Login Here
                  </TooltipContent>
                )}
              </Tooltip>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        {/* Only show opt-in card if not closed */}
        {!isCardClosed && (
          <SidebarFooter
            className={cn('group-data-[collapsible=icon]:hidden', className)}
          >
            <SidebarMenu>
              <SidebarMenuItem>
                <AuthOptInCard />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        )}
      </>
    );
  }

  return (
    <SidebarFooter className={className}>
      <SidebarMenu>
        {!open && !isMobile && <PreferenceDialogButton isOpen={open} />}
        <SidebarMenuItem className="space-y-2">
          <DropdownMenu modal={isMobile}>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="rounded-full ring-0 ring-transparent data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="size-8 rounded-full">
                  <AvatarImage
                    src={user_profile?.avatar_url ?? undefined}
                    alt={user_profile?.username as string}
                  />
                  <AvatarFallback className="rounded-full border bg-background-subtle">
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
              <DropdownMenuGroup className="p-0 font-normal">
                <DropdownMenuItem
                  onClick={() => openDialog()}
                  className="flex items-center gap-2 px-2 py-1.5 text-left text-sm"
                >
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {user_profile?.full_name ?? user_profile?.username}
                    </span>
                    <span className="truncate text-xs">
                      {user_profile?.email}
                    </span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => openDialog()}>
                  <Settings />
                  Preferences
                </DropdownMenuItem>
              </DropdownMenuGroup>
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
              <LogOutButton variant="dropdownItem" />
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}
