'use client';
import {
  BrushCleaning,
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

import { useChatHistoryActions } from '@/hooks/use-chat-actions';
import { groupChatsByDate } from '@/utils/chats';
import type { Chats, UserFavoriteChats } from '@llml/supabase/types';
import { toast } from '@llml/ui/components/toast';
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
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@llml/ui/components/ui/sidebar';
import { TextScramble } from '@llml/ui/components/ui/text-scramble';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { useCopyToClipboard } from '@llml/ui/hooks/use-copy-to-clipboard';
import { cn } from '@llml/ui/lib/utils';
import { useParams, useSelectedLayoutSegments } from 'next/navigation';
import { memo, useMemo } from 'react';

// for rendering loading state of title updating and favorite state
export type ChatHistoryItem = Chats & {
  isUpdatingTitle?: boolean;
  user_favorite_chats?: Array<UserFavoriteChats>;
};

interface ChatItemProps {
  chat: ChatHistoryItem;
  isMobile: boolean;
  isValidating?: boolean;
  currentParamsId: string | string[] | undefined;
  onDelete: (chatId: string) => void;
  setOpenMobile: (open: boolean) => void;
  onToggleFavorite: (chatId: string, isFavorited: boolean) => void;
}

export const isChatFavorited = (chat: ChatHistoryItem) =>
  Boolean(chat.user_favorite_chats?.length);

export const isDefaultChat = (chat: ChatHistoryItem) =>
  chat.id === 'why-llml' || chat.id === 'full-markdown-showcase';

function useFilteredChatHistory(chatHistory: Array<Chats> | undefined) {
  return useMemo(
    () =>
      chatHistory?.filter(
        (chat) => !isChatFavorited(chat),
        // && !isDefaultChat(chat),
      ) ?? [],
    [chatHistory],
  );
}

const PureChatItem = ({
  chat,
  isMobile,
  isValidating,
  currentParamsId,
  onDelete,
  onToggleFavorite,
  setOpenMobile,
}: ChatItemProps) => {
  const segments = useSelectedLayoutSegments();
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  const showScramble = chat.isUpdatingTitle && isValidating;

  const isChatActive =
    segments[3] === chat.id ||
    chat.id === currentParamsId ||
    chat.isUpdatingTitle;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={isChatActive}>
        <Link
          title={chat.title}
          href={`/chat/${chat.id}`}
          onClick={() => setOpenMobile(false)}
          className={cn(chat.isUpdatingTitle && 'animate-pulse')}
        >
          <MessageSquare className="text-muted-foreground" />
          <span className="flex items-center">
            {showScramble ? (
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
        <DropdownMenu modal={isMobile}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuAction
              className="mr-0.5 ring-0 ring-transparent focus-within:ring-0 focus:ring-0 active:ring-0 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              showOnHover={!isChatActive}
            >
              {isCopied ? <Check /> : <MoreHorizontal />}
              <span className="sr-only">Copy</span>
            </SidebarMenuAction>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 rounded-lg bg-background-subtle"
            side={isMobile ? 'bottom' : 'right'}
            align={isMobile ? 'end' : 'start'}
          >
            {!isDefaultChat(chat) && (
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
            )}
            <DropdownMenuItem asChild>
              <Link href={`/chat/${chat.id}`} target="_blank">
                <ExternalLink className="text-muted-foreground" />
                <span>Open in New Tab</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                copyToClipboard(`${window.location.origin}/chat/${chat.id}`);
                toast({
                  status: 'success',
                  title: 'Link copied to clipboard',
                });
              }}
            >
              <Clipboard className="text-muted-foreground" />
              <span>Copy Link</span>
            </DropdownMenuItem>
            {!isDefaultChat(chat) && (
              <>
                <DropdownMenuSeparator />
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem className="cursor-pointer text-destructive focus:bg-destructive/15 focus:text-destructive dark:text-red-500">
                    <Trash2 className="text-destructive dark:text-red-500" />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </AlertDialogTrigger>
              </>
            )}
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
  // Re-render if chat id changes
  if (prevProps.chat.id !== nextProps.chat.id) return false;

  if (prevProps.currentParamsId !== nextProps.currentParamsId) return false;

  // Re-render if mobile state changes (affects dropdown positioning)
  if (prevProps.isMobile !== nextProps.isMobile) return false;

  // Re-render if chat title changes
  if (prevProps.chat.title !== nextProps.chat.title) return false;

  // Re-render if isValidating changes
  if (prevProps.isValidating !== nextProps.isValidating) return false;

  // Re-render if isUpdatingTitle changes
  if (prevProps.chat.isUpdatingTitle !== nextProps.chat.isUpdatingTitle)
    return false;

  // Re-render if favorite status changes
  if (isChatFavorited(prevProps.chat) !== isChatFavorited(nextProps.chat))
    return false;

  // All other props can be skipped for comparison
  return true;
});

interface ChatHistoryProps extends Omit<ChatItemProps, 'chat' | 'isActive'> {
  chatHistory: Array<Chats>;
  paramsId?: string | string[] | undefined;
  isValidating: boolean;
}

function ChatGroup({
  label,
  chats,
  maxItems,
  isMobile,
  isValidating,
  currentParamsId,
  onDelete,
  onToggleFavorite,
  setOpenMobile,
}: {
  label: ChatGroups[0]['label'];
  chats: Array<Chats>;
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
          currentParamsId={currentParamsId}
          onDelete={onDelete}
          setOpenMobile={setOpenMobile}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
      {/* {chats.slice(maxItems).length > 0 && (
        <SidebarMenuItem>
          <SidebarMenuButton className="text-sidebar-foreground/70" asChild>
            <Link href={`/library?tab=${label}`} target="_blank">
              <MoreHorizontal />
              <span>More</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )} */}
    </>
  );
}

export type ChatGroups = {
  label:
    | 'Today'
    | 'Yesterday'
    | 'Last 7 days'
    | 'Last 30 days'
    | 'Older'
    | 'Examples';
  chats: Array<Chats>;
  maxItems: number;
}[];

function ChatHistoryList({
  chatHistory,
  isMobile,
  isValidating,
  currentParamsId,
  onDelete,
  onToggleFavorite,
  setOpenMobile,
}: ChatHistoryProps) {
  const groupedChats = groupChatsByDate(chatHistory);

  // TODO: add typescript types for chatGroups
  // TODO: add logic for hidden groups

  const chatGroups: ChatGroups = [
    { label: 'Today', chats: groupedChats.today, maxItems: 100 },
    { label: 'Yesterday', chats: groupedChats.yesterday, maxItems: 100 },
    { label: 'Last 7 days', chats: groupedChats.lastWeek, maxItems: 100 },
    { label: 'Last 30 days', chats: groupedChats.lastMonth, maxItems: 100 },
    { label: 'Older', chats: groupedChats.older, maxItems: 100 },
    { label: 'Examples', chats: groupedChats.demo, maxItems: 100 },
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
          isValidating={isValidating}
          currentParamsId={currentParamsId}
          onDelete={onDelete}
          onToggleFavorite={onToggleFavorite}
          setOpenMobile={setOpenMobile}
        />
      ))}
    </>
  );
}

function ChatHistoryClean({
  handleDeleteAll,
}: { handleDeleteAll: () => Promise<void> }) {
  return (
    <Tooltip>
      <AlertDialog>
        <AlertDialogTrigger className="pb-1 opacity-0 transition-all duration-200 ease-out group-hover:opacity-100 data-[state=open]:opacity-100">
          <TooltipTrigger asChild>
            <BrushCleaning className="size-4 text-muted-foreground transition-all duration-200 ease-out hover:rotate-12 hover:text-destructive" />
          </TooltipTrigger>
        </AlertDialogTrigger>
        <TooltipContent side="right">
          <span>Delete all chat history</span>
        </TooltipContent>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete all
              your chat history ( including pinned chats ) and remove your data
              from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="ring-0">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAll}
              className="bg-destructive text-primary hover:bg-destructive/80"
            >
              Confirm Delete All Chat History
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Tooltip>
  );
}

export interface NavChatHistoryProps {
  user_id?: string;
  chatHistory?: Array<Chats>;
  isValidating: boolean;
  deleteChatMutate: (chatId: Chats['id']) => Promise<Array<Chats> | undefined>;
  toggleChatFavoriteMutate: (
    chatId: Chats['id'],
    isFavorited: boolean,
  ) => Promise<Array<Chats> | undefined>;
  deleteAllChatMutate?: () => Promise<Array<Chats> | undefined>;
}

export function NavChatHistory({
  user_id,
  chatHistory,
  isValidating,
  deleteChatMutate,
  toggleChatFavoriteMutate,
  deleteAllChatMutate,
}: NavChatHistoryProps) {
  const { id: currentParamsId } = useParams();
  const { isMobile, setOpenMobile } = useSidebar();

  const { handleDelete, handleToggleFavorite, handleDeleteAll } =
    useChatHistoryActions({
      user_id,
      currentParamsId,
      deleteChatMutate,
      toggleChatFavoriteMutate,
      deleteAllChatMutate,
    });

  const chatHistoryWithoutFavorites = useFilteredChatHistory(chatHistory);

  if (!chatHistory || chatHistory.length === 0) {
    return (
      <SidebarGroup className="group-data-[collapsible=icon]:hidden group-data-[state=collapsed]:hidden">
        <SidebarGroupLabel>Start a conversation</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem className="flex w-full flex-row items-center justify-center gap-2 px-2 text-muted-foreground text-sm">
            Your conversations will appear here once you start chatting
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    );
  }

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel className="flex items-center justify-between">
        <span>Recent Chats</span>
        {chatHistory.filter((chat) => !isDefaultChat(chat)).length > 0 && (
          <ChatHistoryClean handleDeleteAll={handleDeleteAll} />
        )}
      </SidebarGroupLabel>
      <SidebarMenu>
        <ChatHistoryList
          isMobile={isMobile}
          onDelete={handleDelete}
          isValidating={isValidating}
          setOpenMobile={setOpenMobile}
          currentParamsId={currentParamsId}
          onToggleFavorite={handleToggleFavorite}
          chatHistory={chatHistoryWithoutFavorites}
        />
      </SidebarMenu>
    </SidebarGroup>
  );
}
