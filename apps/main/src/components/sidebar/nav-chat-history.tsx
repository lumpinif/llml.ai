'use client';
import {
  Check,
  Clipboard,
  ExternalLink,
  MessageSquare,
  MoreHorizontal,
  Star,
  StarOff,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

import type { Chat, UserFavoriteChat } from '@llml/supabase/types';

import { useChatHistoryActions } from '@/hooks/use-chat-actions';
import { groupChatsByDate } from '@/utils/chats';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@llml/ui/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@llml/ui/components/ui/dropdown-menu';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@llml/ui/components/ui/sidebar';
import { TextScramble } from '@llml/ui/components/ui/text-scramble';
import { useCopyToClipboard } from '@llml/ui/hooks/use-copy-to-clipboard';
import { cn } from '@llml/ui/lib/utils';
import { useParams } from 'next/navigation';
import { memo } from 'react';

// for rendering loading state of title updating and favorite state
export type ChatHistoryItem = Chat & {
  isUpdatingTitle?: boolean;
  user_favorite_chat?: UserFavoriteChat[];
};

interface ChatItemProps {
  chat: ChatHistoryItem;
  isActive: boolean;
  isMobile: boolean;
  isValidating?: boolean;
  onDelete: (chatId: string) => void;
  setOpenMobile: (open: boolean) => void;
  onToggleFavorite: (chatId: string, isFavorited: boolean) => void;
}

export const isChatFavorited = (chat: ChatHistoryItem) =>
  Boolean(chat.user_favorite_chat?.length);

const PureChatItem = ({
  chat,
  isActive,
  isMobile,
  isValidating,
  onDelete,
  setOpenMobile,
  onToggleFavorite,
}: ChatItemProps) => {
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={isActive}>
        <Link href={`/chat/${chat.id}`} onClick={() => setOpenMobile(false)}>
          <MessageSquare className="text-muted-foreground" />
          <span className="flex items-center">
            {chat.isUpdatingTitle && isValidating ? (
              <TextScramble as="span" speed={0.01} className="animate-pulse">
                {chat.title}
              </TextScramble>
            ) : (
              chat.title
            )}
          </span>
        </Link>
      </SidebarMenuButton>
      <AlertDialog>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuAction
              className="mr-0.5 ring-0 ring-transparent focus-within:ring-0 focus:ring-0 active:ring-0 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              showOnHover={!isActive}
            >
              {isCopied ? <Check /> : <MoreHorizontal />}
              <span className="sr-only">More</span>
            </SidebarMenuAction>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 rounded-lg"
            side={isMobile ? 'bottom' : 'right'}
            align={isMobile ? 'end' : 'start'}
          >
            <DropdownMenuItem
              onClick={() => onToggleFavorite(chat.id, isChatFavorited(chat))}
            >
              {isChatFavorited(chat) ? (
                <StarOff
                  className={cn(
                    'text-muted-foreground',
                    isChatFavorited(chat) && 'fill-current text-yellow-500',
                  )}
                />
              ) : (
                <Star
                  className={cn(
                    'text-muted-foreground',
                    isChatFavorited(chat) && 'fill-current text-yellow-500',
                  )}
                />
              )}
              <span>
                {isChatFavorited(chat)
                  ? 'Remove from Favorites'
                  : 'Add to Favorites'}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/chat/${chat.id}`} target="_blank">
                <ExternalLink className="text-muted-foreground" />
                <span>Open in New Tab</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                copyToClipboard(`${window.location.origin}/chat/${chat.id}`);
                toast.success('Link copied to clipboard');
              }}
            >
              <Clipboard className="text-muted-foreground" />
              <span>Copy Link</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <AlertDialogTrigger asChild>
              <DropdownMenuItem className="cursor-pointer text-destructive focus:bg-destructive/15 focus:text-destructive dark:text-red-500">
                <Trash2 className="text-destructive" />
                <span>Delete</span>
              </DropdownMenuItem>
            </AlertDialogTrigger>
          </DropdownMenuContent>
        </DropdownMenu>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              account and remove your data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="ring-0">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onDelete(chat.id);
              }}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarMenuItem>
  );
};

export const ChatItem = memo(PureChatItem, (prevProps, nextProps) => {
  // Re-render if active state changes
  if (prevProps.isActive !== nextProps.isActive) return false;

  // Re-render if mobile state changes (affects dropdown positioning)
  if (prevProps.isMobile !== nextProps.isMobile) return false;

  // Re-render if chat title changes
  if (prevProps.chat.title !== nextProps.chat.title) return false;

  // Re-render if isValidating changes
  if (prevProps.isValidating !== nextProps.isValidating) return false;

  // Re-render if isUpdatingTitle changes
  if (prevProps.chat.isUpdatingTitle !== nextProps.chat.isUpdatingTitle)
    return false;

  if (prevProps.chat.user_favorite_chat !== nextProps.chat.user_favorite_chat)
    return false;

  // All other props can be skipped for comparison
  return true;
});

interface ChatHistoryProps extends Omit<ChatItemProps, 'chat' | 'isActive'> {
  chatHistory: Array<Chat>;
  paramsId: string | string[] | undefined;
  isValidating?: boolean;
}

function ChatGroup({
  label,
  chats,
  maxItems,
  isMobile,
  paramsId,
  isValidating,
  onDelete,
  onToggleFavorite,
  setOpenMobile,
}: {
  label: ChatGroups[0]['label'];
  chats: Array<Chat>;
  maxItems: number;
} & Omit<ChatHistoryProps, 'chatHistory'>) {
  if (!chats.length) return null;

  return (
    <>
      <SidebarGroupLabel className="px-2 py-1 text-sidebar-foreground/50 text-xs">
        {label}
      </SidebarGroupLabel>
      {chats.slice(0, maxItems).map((chat) => (
        <ChatItem
          key={chat.id}
          chat={chat}
          isMobile={isMobile}
          isValidating={isValidating}
          isActive={chat.id === paramsId}
          onDelete={onDelete}
          setOpenMobile={setOpenMobile}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
      {chats.slice(maxItems).length > 0 && (
        <SidebarMenuItem>
          <SidebarMenuButton className="text-sidebar-foreground/70" asChild>
            <Link href={`/library?tab=${label}`} target="_blank">
              <MoreHorizontal />
              <span>More</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )}
    </>
  );
}

export type ChatGroups = {
  label: 'Today' | 'Yesterday' | 'Last 7 days' | 'Last 30 days' | 'Older';
  chats: Array<Chat>;
  maxItems: number;
}[];

function ChatHistoryList({
  chatHistory,
  isMobile,
  paramsId,
  isValidating,
  onDelete,
  onToggleFavorite,
  setOpenMobile,
}: ChatHistoryProps) {
  const groupedChats = groupChatsByDate(chatHistory);

  // TODO: add typescript types for chatGroups
  const chatGroups: ChatGroups = [
    { label: 'Today', chats: groupedChats.today, maxItems: 10 },
    { label: 'Yesterday', chats: groupedChats.yesterday, maxItems: 2 },
    { label: 'Last 7 days', chats: groupedChats.lastWeek, maxItems: 3 },
    { label: 'Last 30 days', chats: groupedChats.lastMonth, maxItems: 3 },
    { label: 'Older', chats: groupedChats.older, maxItems: 3 },
  ];

  return (
    <>
      {chatGroups.map(({ label, chats, maxItems }) => (
        <ChatGroup
          key={label}
          label={label}
          chats={chats}
          maxItems={maxItems}
          isMobile={isMobile}
          paramsId={paramsId}
          isValidating={isValidating}
          onDelete={onDelete}
          onToggleFavorite={onToggleFavorite}
          setOpenMobile={setOpenMobile}
        />
      ))}
    </>
  );
}

export interface NavChatHistoryProps {
  user_id?: string;
  chatHistory?: Array<Chat>;
  isValidating: boolean;
  deleteChatMutate: (chatId: Chat['id']) => Promise<Array<Chat> | undefined>;
  toggleChatFavoriteMutate: (
    chatId: Chat['id'],
    isFavorited: boolean,
  ) => Promise<Array<Chat> | undefined>;
}

export function NavChatHistory({
  user_id,
  chatHistory,
  isValidating = false,
  deleteChatMutate,
  toggleChatFavoriteMutate,
}: NavChatHistoryProps) {
  const { id: paramsId } = useParams();
  const { isMobile, setOpenMobile } = useSidebar();

  const { handleDelete, handleToggleFavorite } = useChatHistoryActions({
    user_id,
    paramsId,
    deleteChatMutate,
    toggleChatFavoriteMutate,
  });

  const chatHistoryWithoutFavorites =
    chatHistory?.filter((chat) => !isChatFavorited(chat)) ?? [];

  if (!user_id) {
    return (
      <SidebarGroup>
        <SidebarGroupContent>
          <div className="flex w-full flex-row items-center justify-center gap-2 px-2 text-sm text-zinc-500">
            Login to save and revisit previous chats!
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }

  if (!chatHistory || chatHistory.length === 0) {
    return (
      <SidebarGroup>
        <SidebarGroupLabel>Start a conversation</SidebarGroupLabel>
        <SidebarGroupContent>
          <div className="flex w-full flex-row items-center justify-center gap-2 px-2 text-muted-foreground text-sm">
            Your conversations will appear here once you start chatting
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }

  return (
    <>
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel>Recent Chats</SidebarGroupLabel>
        <SidebarMenu>
          <ChatHistoryList
            paramsId={paramsId}
            isMobile={isMobile}
            onDelete={handleDelete}
            isValidating={isValidating}
            setOpenMobile={setOpenMobile}
            onToggleFavorite={handleToggleFavorite}
            chatHistory={chatHistoryWithoutFavorites}
          />
        </SidebarMenu>
      </SidebarGroup>
    </>
  );
}
