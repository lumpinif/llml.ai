'use client';

import { MessageCircleQuestion, ScanSearch, Settings2 } from 'lucide-react';
import {
  useSelectedLayoutSegment,
  useSelectedLayoutSegments,
} from 'next/navigation';
import * as React from 'react';

import { useChatHistory } from '@/hooks/use-chat-history';
import type { Chat, Profile } from '@llml/supabase/types';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from '@llml/ui/components/ui/sidebar';
import { NavChatHistory } from './nav-chat-history';
import { NavFavorites } from './nav-favorites';
import { NavHeader } from './nav-header';
import { NavMain } from './nav-main';
import { SidebarFooterComponent } from './sidebar-footer';

const data = {
  navMain: [
    {
      title: 'AI Crawler',
      url: '/crawl',
      icon: ScanSearch,
    },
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

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user_profile: Profile | null;
  initialChatHistory: Array<Chat> | null;
}

export function AppSidebar({
  user_profile,
  initialChatHistory,
  ...props
}: AppSidebarProps) {
  const user_id = user_profile?.id;
  const segments = useSelectedLayoutSegments();

  const navData = {
    navMain: [
      {
        title: 'AI Crawler',
        url: '/crawl',
        icon: ScanSearch,
        isActive: segments[1] === 'crawl',
      },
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
    isValidating,
  } = useChatHistory(user_id, initialChatHistory);

  return (
    <Sidebar
      variant="inset"
      collapsible="icon"
      className="border-r-0"
      {...props}
    >
      <SidebarHeader>
        <NavHeader />
        <NavMain items={navData.navMain} />
      </SidebarHeader>
      <SidebarContent>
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
        />
        {/* <NavSecondary items={data.navSecondary} className="mt-auto" /> */}
      </SidebarContent>
      <SidebarFooterComponent user_profile={user_profile} />
      <SidebarRail />
    </Sidebar>
  );
}
