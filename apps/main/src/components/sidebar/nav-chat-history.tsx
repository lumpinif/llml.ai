'use client';
import {
  Check,
  ExternalLink,
  MessageSquare,
  MoreHorizontal,
  Share,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

import type { Chat } from '@llml/supabase/types';

import { useChatHistory } from '@/hooks/use-chat-history';
import type { GroupedChats } from '@/utils/chats';
import { deleteChatById } from '@llml/supabase/mutations';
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
import { useParams, useRouter } from 'next/navigation';
import { memo } from 'react';

// for rendering loading state of title updating
type RealUpdatingChat = Chat & {
  isUpdatingTitle?: boolean;
};

interface ChatItemProps {
  chat: RealUpdatingChat;
  isActive: boolean;
  isMobile: boolean;
  onDelete: (chatId: string) => void;
  setOpenMobile: (open: boolean) => void;
  isValidating?: boolean;
}

const PureChatItem = ({
  chat,
  isActive,
  isMobile,
  onDelete,
  setOpenMobile,
  isValidating,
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
              className="mr-0.5 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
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
              <Share className="text-muted-foreground" />
              <span>Share</span>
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

  // All other props can be skipped for comparison
  return true;
});

interface NavChatHistoryProps {
  initialChatHistory: Array<Chat> | null;
  user_id?: string;
  groupedChatsByDate: GroupedChats;
}

export function NavChatHistory({
  initialChatHistory,
  user_id,
  groupedChatsByDate,
}: NavChatHistoryProps) {
  const router = useRouter();
  const { id: paramsId } = useParams();
  const { isMobile, setOpenMobile } = useSidebar();

  const {
    data: chatHistory,
    mutate,
    isValidating,
  } = useChatHistory(user_id, initialChatHistory);

  const handleDelete = async (chatId: string) => {
    try {
      toast.promise(
        mutate(
          async (currentChats: Chat[] = []) => {
            await deleteChatById({ id: chatId });
            return currentChats.filter((chat) => chat.id !== chatId);
          },
          {
            optimisticData: (currentChats: Chat[] = []) =>
              currentChats.filter((chat) => chat.id !== chatId),
            rollbackOnError: (error: unknown) => {
              // Don't rollback on navigation aborts
              return error instanceof Error && error.name !== 'AbortError';
            },
            revalidate: false,
          },
        ),
        {
          loading: 'Deleting chat...',
          success: () => {
            if (chatId === paramsId) {
              router.push('/');
            }
            return 'Chat deleted successfully';
          },
          error: 'Failed to delete chat',
        },
      );
    } catch (error) {
      console.error('Delete chat error:', error);
    }
  };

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
            // chatHistory={chatHistory}
            onDelete={handleDelete}
            setOpenMobile={setOpenMobile}
            isValidating={isValidating}
            groupedChatsByDate={groupedChatsByDate}
          />
          {chatHistory.length > 10 && (
            <SidebarMenuItem>
              <SidebarMenuButton className="text-sidebar-foreground/70">
                <MoreHorizontal />
                <span>More</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarGroup>
    </>
  );
}

interface ChatHistoryProps extends Omit<ChatItemProps, 'chat' | 'isActive'> {
  // chatHistory: Array<Chat>;
  paramsId: string | string[] | undefined;
  isValidating?: boolean;
  groupedChatsByDate: GroupedChats;
}

function ChatHistoryList({
  // chatHistory,
  isMobile,
  onDelete,
  paramsId,
  setOpenMobile,
  isValidating,
  groupedChatsByDate,
}: ChatHistoryProps) {
  // const groupedChats = groupChatsByDate(chatHistory);
  return (
    <>
      {groupedChatsByDate.today.length > 0 && (
        <>
          <SidebarGroupLabel className="px-2 py-1 text-sidebar-foreground/50 text-xs">
            Today
          </SidebarGroupLabel>
          {groupedChatsByDate.today.map((chat) => (
            <ChatItem
              key={chat.id}
              chat={chat}
              isMobile={isMobile}
              onDelete={onDelete}
              isActive={chat.id === paramsId}
              setOpenMobile={setOpenMobile}
              isValidating={isValidating}
            />
          ))}
        </>
      )}

      {groupedChatsByDate.yesterday.length > 0 && (
        <>
          <SidebarGroupLabel className="px-2 py-1 text-sidebar-foreground/50 text-xs">
            Yesterday
          </SidebarGroupLabel>
          {groupedChatsByDate.yesterday.map((chat) => (
            <ChatItem
              key={chat.id}
              chat={chat}
              isActive={chat.id === paramsId}
              isMobile={isMobile}
              onDelete={onDelete}
              setOpenMobile={setOpenMobile}
              isValidating={isValidating}
            />
          ))}
        </>
      )}

      {groupedChatsByDate.lastWeek.length > 0 && (
        <>
          <SidebarGroupLabel className="px-2 py-1 text-sidebar-foreground/50 text-xs">
            Last 7 days
          </SidebarGroupLabel>
          {groupedChatsByDate.lastWeek.map((chat) => (
            <ChatItem
              key={chat.id}
              chat={chat}
              isActive={chat.id === paramsId}
              isMobile={isMobile}
              onDelete={onDelete}
              setOpenMobile={setOpenMobile}
              isValidating={isValidating}
            />
          ))}
        </>
      )}

      {groupedChatsByDate.lastMonth.length > 0 && (
        <>
          <SidebarGroupLabel className="px-2 py-1 text-sidebar-foreground/50 text-xs">
            Last 30 days
          </SidebarGroupLabel>
          {groupedChatsByDate.lastMonth.map((chat) => (
            <ChatItem
              key={chat.id}
              chat={chat}
              isActive={chat.id === paramsId}
              isMobile={isMobile}
              onDelete={onDelete}
              setOpenMobile={setOpenMobile}
              isValidating={isValidating}
            />
          ))}
        </>
      )}

      {groupedChatsByDate.older.length > 0 && (
        <>
          <SidebarGroupLabel className="px-2 py-1 text-sidebar-foreground/50 text-xs">
            Older
          </SidebarGroupLabel>
          {groupedChatsByDate.older.map((chat) => (
            <ChatItem
              key={chat.id}
              chat={chat}
              isActive={chat.id === paramsId}
              isMobile={isMobile}
              onDelete={onDelete}
              setOpenMobile={setOpenMobile}
              isValidating={isValidating}
            />
          ))}
        </>
      )}
    </>
  );
}
