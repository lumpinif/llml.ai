import {
  getChatsByUserId,
  getUserLinksTrees,
  getUserProfileWithActiveSub,
} from '@llml/supabase/queries';
import { Toaster } from 'sonner';

import { Cookies } from '@/config';
import { DEMOCHATHISTORY } from '@/config/initial-chat-history';
import { BrowserTreeProvider } from '@/hooks/use-browser-tree';
import {
  getAuthOptInCardState,
  getCallToUpdateCardState,
} from '@/lib/opt-in-card-helpers';
import { SidebarInset, SidebarProvider } from '@llml/ui/components/ui/sidebar';
import { OptInCardsProvider } from '@llml/ui/hooks/opt-in-cards-provider';
import { cn } from '@llml/ui/lib/utils';
import { ThemeProvider } from 'next-themes';
import { cookies } from 'next/headers';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import { SWRConfig } from 'swr';
import { Artifact } from '../artifact';
import { ArtifactStatesProvider } from '../artifact/artifact-state.context';
import { ArtifactsSidebarProvider } from '../artifact/artifacts-sidebar';
import { ArtifactBrowser } from '../artifact/browser/browser';
import { BrowserSidebar } from '../artifact/browser/browser.art.sidebar';
import { LayoutHeader } from '../header/layout-header';
import { PreferencesDialogProvider } from '../preferences/preferences-dialog-provider';
import { AppSidebar } from '../sidebar/app-sidebar';

type ProviderProps = {
  children: ReactNode;
};

export async function Providers({ children }: ProviderProps) {
  // TODO: MIGRATE THIS TO getProfile() instead
  const { userProfileWithActiveSub } = await getUserProfileWithActiveSub();
  // TODO: CONSIDER ADDING A GUEST TABLE FOR STORING GUEST USER DATA

  const cookieStore = await cookies();
  const sidebarState = cookieStore.get('sidebar:state')?.value;
  const sidebarWidth = cookieStore.get('sidebar:width')?.value;

  // Get artifacts state from cookies
  const artifactsSidebarState = cookieStore.get(
    'artifacts:sidebar:state',
  )?.value;
  const artifactsSidebarWidth = cookieStore.get(
    'artifacts:sidebar:width',
  )?.value;
  const artifactsState = cookieStore.get('artifacts:state')?.value;
  const artifactsWidth = cookieStore.get('artifacts:width')?.value;
  const artifactsFullWindow = cookieStore.get('artifacts:fullwindow')?.value;
  const artifactsPreviousWidth = cookieStore.get('artifacts:prevwidth')?.value;

  let defaultArtifactsWidth = '58rem';
  if (artifactsWidth) {
    defaultArtifactsWidth = artifactsWidth;
  }

  // Get opt-in card states from server-side
  const authOptInCardState = await getAuthOptInCardState();
  const callToUpdateCardState = await getCallToUpdateCardState();

  let defaultOpen = false;
  let defaultArtifactsSidebarOpen = true;
  if (sidebarState) {
    defaultOpen = sidebarState === 'true';
  }
  if (artifactsSidebarState) {
    defaultArtifactsSidebarOpen = artifactsSidebarState === 'true';
  }

  let defaultVisible = false;
  if (artifactsState) {
    defaultVisible = artifactsState === 'true';
  }

  let defaultIsFullWindow = false;
  if (artifactsFullWindow) {
    defaultIsFullWindow = artifactsFullWindow === 'true';
  }

  const userChatHistory = userProfileWithActiveSub
    ? await getChatsByUserId({ user_id: userProfileWithActiveSub.id })
    : DEMOCHATHISTORY;

  const { linksTrees: initialUserLinksTrees, chatIdUrlsMap } =
    await getUserLinksTrees({
      user_id: userProfileWithActiveSub?.id,
    });

  // Prepare SWR fallback data including artifact sidebar content
  const swrFallbackData: Record<string, unknown> = {
    '/api/ai/chat/history': userChatHistory,
  };

  // Add user-specific data if user is authenticated
  // if (userProfileWithActiveSub) {
  //   swrFallbackData[
  //     unstable_serialize([
  //       '/api/llml/links/history',
  //       userProfileWithActiveSub.id,
  //     ])
  //   ] = initialUserLinksTrees;
  // }

  const defaultInsetClassname = cn(
    '!overflow-hidden peer-data-[variant=inset]:max-h-[calc(100svh-theme(spacing.4))] max-md:max-h-[calc(100svh-theme(spacing.4))] md:shadow-lg md:dark:border',
    'peer-data-[variant=inset]:min-h-[calc(100svh-theme(spacing.4))] md:peer-data-[state=collapsed]:peer-data-[variant=inset]:ml-1 md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow',
  );

  return (
    <SWRConfig
      value={{
        fallback: swrFallbackData,
      }}
    >
      <NuqsAdapter>
        <ThemeProvider
          enableSystem
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
        >
          <Toaster position="top-center" />
          <SidebarProvider
            defaultOpen={defaultOpen}
            defaultWidth={sidebarWidth}
          >
            <OptInCardsProvider
              authCardCookieKey={Cookies.AUTH_OPT_IN_CARD_COOKIE_KEY}
              authCardState={authOptInCardState}
              callToUpdateCardCookieKey={Cookies.CALL_TO_UPDATE_CARD_COOKIE_KEY}
              callToUpdateCardState={callToUpdateCardState}
              expiryHours={Cookies.COOKIE_EXPIRY_HOURS}
            >
              <BrowserTreeProvider>
                <PreferencesDialogProvider
                  userProfileWithActiveSub={userProfileWithActiveSub}
                >
                  <ArtifactStatesProvider
                    defaultVisible={defaultVisible}
                    defaultWidth={defaultArtifactsWidth}
                    defaultIsFullWindow={defaultIsFullWindow}
                    defaultPreviousWidth={artifactsPreviousWidth}
                  >
                    <ArtifactsSidebarProvider
                      defaultOpen={defaultArtifactsSidebarOpen}
                      defaultWidth={artifactsSidebarWidth}
                    >
                      <AppSidebar
                        initialChatHistory={userChatHistory}
                        userProfileWithActiveSub={userProfileWithActiveSub}
                      />
                      <SidebarInset
                        className={cn(
                          defaultInsetClassname,
                          '!shadow-none border-none bg-sidebar-background',
                        )}
                      >
                        <LayoutHeader />
                        {children}
                      </SidebarInset>
                      <Artifact
                        sidebarInsetProps={{
                          className: cn(
                            defaultInsetClassname,
                            'peer-data-[variant=inset]:max-h-[calc(100svh-theme(spacing.28))] max-md:max-h-[calc(100svh-theme(spacing.28))]',
                            'peer-data-[variant=inset]:min-h-[calc(100svh-theme(spacing.28))] md:peer-data-[variant=inset]:mt-14 md:peer-data-[variant=inset]:mr-4 md:peer-data-[variant=inset]:!ml-4',
                          ),
                        }}
                      >
                        <ArtifactBrowser
                          chatIdUrlsMap={chatIdUrlsMap}
                          user_id={userProfileWithActiveSub?.id}
                          initialUserLinksTrees={initialUserLinksTrees}
                        >
                          <BrowserSidebar
                            chatIdUrlMap={chatIdUrlsMap}
                            defaultWidth={artifactsWidth}
                            user_id={userProfileWithActiveSub?.id}
                            initialUserLinksTrees={initialUserLinksTrees}
                          />
                        </ArtifactBrowser>
                      </Artifact>
                    </ArtifactsSidebarProvider>
                  </ArtifactStatesProvider>
                </PreferencesDialogProvider>
              </BrowserTreeProvider>
            </OptInCardsProvider>
          </SidebarProvider>
        </ThemeProvider>
      </NuqsAdapter>
    </SWRConfig>
  );
}
