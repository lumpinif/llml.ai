'use client';

import {
  AudioWaveform,
  BookOpen,
  Command,
  FolderClosed,
  MessageCircleQuestion,
  ScanSearch,
  Settings2,
} from 'lucide-react';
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
import { NavSecondary } from './nav-secondary';
import { NavWorkspaces } from './nav-workspaces';
import { SidebarFooterComponent } from './sidebar-footer';

const data = {
  navMain: [
    {
      title: 'AI Crawler',
      url: '/crawl',
      icon: ScanSearch,
    },
    {
      title: 'Library',
      url: '/library',
      icon: BookOpen,
    },
    {
      title: 'Projects',
      url: '/projects',
      icon: FolderClosed,
    },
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
  favorites: [
    {
      name: 'Project Management & Task Tracking',
      url: '#',
      emoji: '📊',
    },
    {
      name: 'Family Recipe Collection & Meal Planning',
      url: '#',
      emoji: '🍳',
    },
    {
      name: 'Fitness Tracker & Workout Routines',
      url: '#',
      emoji: '💪',
    },
  ],
  cookbooks: [
    {
      name: 'Personal Life Management',
      emoji: '🏠',
      pages: [
        {
          name: 'Daily Journal & Reflection',
          url: '#',
          emoji: '📔',
        },
        {
          name: 'Health & Wellness Tracker',
          url: '#',
          emoji: '🍏',
        },
        {
          name: 'Personal Growth & Learning Goals',
          url: '#',
          emoji: '🌟',
        },
      ],
    },
    {
      name: 'Professional Development',
      emoji: '💼',
      pages: [
        {
          name: 'Career Objectives & Milestones',
          url: '#',
          emoji: '🎯',
        },
        {
          name: 'Skill Acquisition & Training Log',
          url: '#',
          emoji: '🧠',
        },
        {
          name: 'Networking Contacts & Events',
          url: '#',
          emoji: '🤝',
        },
      ],
    },
    {
      name: 'Creative Projects',
      emoji: '🎨',
      pages: [
        {
          name: 'Writing Ideas & Story Outlines',
          url: '#',
          emoji: '✍️',
        },
        {
          name: 'Art & Design Portfolio',
          url: '#',
          emoji: '🖼️',
        },
        {
          name: 'Music Composition & Practice Log',
          url: '#',
          emoji: '🎵',
        },
      ],
    },
    {
      name: 'Home Management',
      emoji: '🏡',
      pages: [
        {
          name: 'Household Budget & Expense Tracking',
          url: '#',
          emoji: '💰',
        },
        {
          name: 'Home Maintenance Schedule & Tasks',
          url: '#',
          emoji: '🔧',
        },
        {
          name: 'Family Calendar & Event Planning',
          url: '#',
          emoji: '📅',
        },
      ],
    },
    {
      name: 'Travel & Adventure',
      emoji: '🧳',
      pages: [
        {
          name: 'Trip Planning & Itineraries',
          url: '#',
          emoji: '🗺️',
        },
        {
          name: 'Travel Bucket List & Inspiration',
          url: '#',
          emoji: '🌎',
        },
        {
          name: 'Travel Journal & Photo Gallery',
          url: '#',
          emoji: '📸',
        },
      ],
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
        <NavMain items={data.navMain} />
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
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooterComponent user_profile={user_profile} />
      <SidebarRail />
    </Sidebar>
  );
}
