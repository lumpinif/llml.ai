import { getChatsByUserId, getUserProfileCached } from '@llml/supabase/queries';
import { Toaster } from 'sonner';

import { SidebarInset, SidebarProvider } from '@llml/ui/components/ui/sidebar';
import { ThemeProvider } from 'next-themes';
import { cookies } from 'next/headers';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import { SWRConfig } from 'swr';
import { LayoutHeader } from '../header/layout-header';
import { AppSidebar } from '../sidebar/app-sidebar';

type ProviderProps = {
  children: ReactNode;
};

export async function Providers({ children }: ProviderProps) {
  const cookieStore = await cookies();
  const user_profile = await getUserProfileCached();
  const initialChatHistory = user_profile
    ? await getChatsByUserId({ user_id: user_profile.id })
    : [];

  const sidebarState = cookieStore.get('sidebar:state')?.value;
  const sidebarWidth = cookieStore.get('sidebar:width')?.value;

  let defaultOpen = true;

  if (sidebarState) {
    defaultOpen = sidebarState === 'true';
  }

  return (
    <SWRConfig
      value={{
        fallback: { '/api/ai/chat/history': initialChatHistory },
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
            <AppSidebar
              user_profile={user_profile}
              initialChatHistory={initialChatHistory}
            />
            <SidebarInset className="overflow-hidden sm:peer-data-[variant=inset]:max-h-[calc(100svh-theme(spacing.4))] md:shadow-lg md:dark:border">
              <LayoutHeader />
              {children}
            </SidebarInset>
          </SidebarProvider>
        </ThemeProvider>
      </NuqsAdapter>
    </SWRConfig>
  );
}
