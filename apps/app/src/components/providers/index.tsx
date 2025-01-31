import { getUserProfileCached } from '@llml/supabase/queries';
import { Toaster } from '@llml/ui/components/toaster';
import { SidebarInset, SidebarProvider } from '@llml/ui/components/ui/sidebar';
import { ThemeProvider } from 'next-themes';
import { cookies } from 'next/headers';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import { LayoutHeader } from '../header/layout-header';
import AppSideBar from '../sidebar/app-sidebar';
import LayoutWrapper from './layout-wrapper';

type ProviderProps = {
  children: ReactNode;
};

export async function Providers({ children }: ProviderProps) {
  const user_profile = await getUserProfileCached();
  const cookieStore = await cookies();

  const sidebarState = cookieStore.get('sidebar:state')?.value;
  const sidebarWidth = cookieStore.get('sidebar:width')?.value;

  let defaultOpen = true;

  if (sidebarState) {
    defaultOpen = sidebarState === 'true';
  }

  return (
    <NuqsAdapter>
      <ThemeProvider
        enableSystem
        attribute="class"
        defaultTheme="dark"
        disableTransitionOnChange
      >
        <SidebarProvider defaultOpen={defaultOpen} defaultWidth={sidebarWidth}>
          <AppSideBar user_profile={user_profile} />
          <SidebarInset className="overflow-hidden sm:peer-data-[variant=inset]:max-h-[calc(100svh-theme(spacing.4))] md:shadow-lg md:dark:border">
            <LayoutHeader />
            {/* <LayoutWrapper> */}
            {children}
            {/* </LayoutWrapper> */}
          </SidebarInset>
        </SidebarProvider>
        <Toaster />
      </ThemeProvider>
    </NuqsAdapter>
  );
}
