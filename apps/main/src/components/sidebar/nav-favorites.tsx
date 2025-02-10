'use client';

import { MoreHorizontal } from 'lucide-react';

import { useChatHistoryActions } from '@/hooks/use-chat-actions';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@llml/ui/components/ui/sidebar';
import { useParams } from 'next/navigation';
import {
  ChatItem,
  type NavChatHistoryProps,
  isChatFavorited,
} from './nav-chat-history';

export function NavFavorites({
  user_id,
  chatHistory,
  isValidating = false,
  deleteChatMutate,
  toggleChatFavoriteMutate,
}: NavChatHistoryProps) {
  const { isMobile, setOpenMobile } = useSidebar();
  const { id: currentParamsId } = useParams();
  const favoritedChats = chatHistory?.filter((chat) => isChatFavorited(chat));
  const { handleDelete, handleToggleFavorite } = useChatHistoryActions({
    user_id,
    currentParamsId,
    deleteChatMutate,
    toggleChatFavoriteMutate,
  });

  if (!favoritedChats || !favoritedChats.length) return null;

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>
        Favorite {favoritedChats.length > 1 ? 'Chats' : 'Chat'}
      </SidebarGroupLabel>
      <SidebarMenu>
        {favoritedChats?.slice(0, 5).map((chat) => (
          <ChatItem
            key={chat.id}
            chat={chat}
            isMobile={isMobile}
            isValidating={isValidating}
            onDelete={handleDelete}
            setOpenMobile={setOpenMobile}
            currentParamsId={currentParamsId}
            onToggleFavorite={handleToggleFavorite}
          />
        ))}
        {favoritedChats?.slice(5).length > 0 && (
          <SidebarMenuItem>
            <SidebarMenuButton className="text-sidebar-foreground/70">
              <MoreHorizontal />
              <span>More</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )}
      </SidebarMenu>
    </SidebarGroup>
  );
}
