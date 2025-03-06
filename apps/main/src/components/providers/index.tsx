import {
  getChatsByUserId,
  getUserProfileWithActiveSub,
} from '@llml/supabase/queries';
import { Toaster } from 'sonner';

import {
  AUTH_OPT_IN_CARD_COOKIE_KEY,
  COOKIE_EXPIRY_HOURS,
} from '@/config/constans';
import { initialChatHistory } from '@/config/initial-chat-history';
import { getAuthOptInCardState } from '@/lib/opt-in-card-helpers';
import { SidebarInset, SidebarProvider } from '@llml/ui/components/ui/sidebar';
import { TooltipProvider } from '@llml/ui/components/ui/tooltip';
import { ThemeProvider } from 'next-themes';
import { cookies } from 'next/headers';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import { SWRConfig } from 'swr';
import { LayoutHeader } from '../header/layout-header';
import { OptInCardsProvider } from '../opt-in-card/opt-in-cards-provider';
import { PreferencesDialogProvider } from '../preferences/preferences-dialog-provider';
import { AppSidebar } from '../sidebar/app-sidebar';

type ProviderProps = {
  children: ReactNode;
};

export async function Providers({ children }: ProviderProps) {
  const { userProfileWithActiveSub } = await getUserProfileWithActiveSub();

  const cookieStore = await cookies();
  const sidebarState = cookieStore.get('sidebar:state')?.value;
  const sidebarWidth = cookieStore.get('sidebar:width')?.value;

  // Get opt-in card state and constants from server-side
  const authOptInCardState = await getAuthOptInCardState();

  let defaultOpen = true;
  if (sidebarState) {
    defaultOpen = sidebarState === 'true';
  }

  const userChatHistory = userProfileWithActiveSub
    ? await getChatsByUserId({ user_id: userProfileWithActiveSub.id })
    : initialChatHistory;

  return (
    <SWRConfig
      value={{
        fallback: { '/api/ai/chat/history': userChatHistory },
      }}
    >
      <NuqsAdapter>
        <ThemeProvider
          enableSystem
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
        >
          <TooltipProvider>
            <Toaster position="top-center" />
            <SidebarProvider
              defaultOpen={defaultOpen}
              defaultWidth={sidebarWidth}
            >
              <OptInCardsProvider
                authCardCookieKey={AUTH_OPT_IN_CARD_COOKIE_KEY}
                expiryHours={COOKIE_EXPIRY_HOURS}
                authCardState={authOptInCardState}
              >
                <PreferencesDialogProvider
                  userProfileWithActiveSub={userProfileWithActiveSub}
                >
                  <AppSidebar
                    initialChatHistory={userChatHistory}
                    userProfileWithActiveSub={userProfileWithActiveSub}
                  />
                  <SidebarInset className="overflow-hidden sm:peer-data-[variant=inset]:max-h-[calc(100svh-theme(spacing.4))] md:shadow-lg md:dark:border">
                    <LayoutHeader />
                    {children}
                  </SidebarInset>
                </PreferencesDialogProvider>
              </OptInCardsProvider>
            </SidebarProvider>
          </TooltipProvider>
        </ThemeProvider>
      </NuqsAdapter>
    </SWRConfig>
  );
}
