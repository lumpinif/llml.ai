'use client';

import { MessageCircleQuestion, Settings2 } from 'lucide-react';
import { useSelectedLayoutSegments } from 'next/navigation';
import * as React from 'react';

import { useChatHistory } from '@/hooks/use-chat-history';
import type { Chats, UserProfileWithActiveSub } from '@llml/supabase/types';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from '@llml/ui/components/ui/sidebar';
import { cn } from '@llml/ui/lib/utils';
import { useArtifactVisibility } from '../artifact/artifact-state.context';
import { NavChatHistory } from './nav-chat-history';
import { NavFavorites } from './nav-favorites';
import { NavFooter } from './nav-footer';
import { NavHeader } from './nav-header';
import { NavMain } from './nav-main';

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  initialChatHistory: Array<Chats> | null;
  userProfileWithActiveSub: UserProfileWithActiveSub | null;
}

export function AppSidebar({
  initialChatHistory,
  userProfileWithActiveSub,
  ...props
}: AppSidebarProps) {
  const user_id = userProfileWithActiveSub?.id;
  const segments = useSelectedLayoutSegments();

  const navData = {
    navMain: [
      // {
      //   title: 'AI Crawler',
      //   url: '/?tab=crawl',
      //   icon: ScanSearch,
      //   isActive: segments[1] === 'crawl',
      // },
      // {
      //   title: 'Library',
      //   url: '/library',
      //   icon: BookOpen,
      // },
      // {
      //   title: 'Projects',
      //   url: '/projects',
      //   icon: FolderClosed,
      // },
    ],
    navSecondary: [
      {
        title: 'Settings',
        url: '#',
        icon: Settings2,
      },
      {
        title: 'Help',
        url: '#',
        icon: MessageCircleQuestion,
      },
    ],
  };

  const {
    data: chatHistory,
    deleteChatMutate,
    toggleChatFavoriteMutate,
    deleteAllChatMutate,
    isValidating,
  } = useChatHistory(user_id, initialChatHistory);

  const { isVisible, isFullWindow } = useArtifactVisibility();

  if (isVisible && isFullWindow) {
    return (
      <Sidebar
        variant="inset"
        collapsible="offcanvas"
        className="hide select-none opacity-0"
        {...props}
      />
    );
  }

  const backgroundColorCN = 'group-data-[state=expanded]:!bg-sidebar';

  return (
    <Sidebar
      variant="inset"
      collapsible="icon"
      className={cn(
        'border-r-[1.5px] group-data-[state=collapsed]:border-none dark:border-border/50 dark:border-r-[1px]',
        backgroundColorCN,
      )}
      {...props}
    >
      <SidebarHeader className={backgroundColorCN}>
        <NavHeader />
        <NavMain items={navData.navMain} />
      </SidebarHeader>
      <SidebarContent
        className={cn(
          'scrollbar-thumb-transparent scrollbar-track-transparent [&:not(:hover)]:minimal-scrollbar',
          backgroundColorCN,
        )}
      >
        <NavFavorites
          user_id={user_id}
          chatHistory={chatHistory}
          isValidating={isValidating}
          deleteChatMutate={deleteChatMutate}
          toggleChatFavoriteMutate={toggleChatFavoriteMutate}
        />
        <NavChatHistory
          user_id={user_id}
          chatHistory={chatHistory}
          isValidating={isValidating}
          deleteChatMutate={deleteChatMutate}
          toggleChatFavoriteMutate={toggleChatFavoriteMutate}
          deleteAllChatMutate={deleteAllChatMutate}
        />
        {/* <NavSecondary items={data.navSecondary} className="mt-auto" /> */}
      </SidebarContent>
      <NavFooter
        userProfileWithActiveSub={userProfileWithActiveSub}
        className={backgroundColorCN}
      />
      <SidebarRail />
    </Sidebar>
  );
}
