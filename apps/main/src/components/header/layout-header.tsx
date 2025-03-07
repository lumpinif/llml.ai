'use client';

// import {
//   Breadcrumb,
//   BreadcrumbItem,
//   BreadcrumbList,
// } from '@llml/ui/components/ui/breadcrumb';
import { Button } from '@llml/ui/components/ui/button';
import { SidebarTrigger } from '@llml/ui/components/ui/sidebar';
import { useIsMobile } from '@llml/ui/hooks/use-mobile';
import { Settings } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { usePreferencesDialog } from '../preferences/preferences-dialog-provider';

export function LayoutHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const isHomePage = pathname === '/';
  const { openDialog } = usePreferencesDialog();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-2 overflow-hidden">
      <div className="flex items-center gap-2 px-4">
        {isMobile && <SidebarTrigger className="-ml-1 text-muted-foreground" />}
        {/* <Breadcrumb>
          <BreadcrumbList>
            {!isHomePage && (
              <BreadcrumbItem
                onClick={() => {
                  router.back();
                }}
                className="hidden text-muted-foreground/50 hover:cursor-pointer hover:text-primary md:block"
              >
                <ChevronLeft className="size-4" />
                Back
              </BreadcrumbItem>
            )}
          </BreadcrumbList>
        </Breadcrumb> */}
      </div>
      <div className="mr-4 flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => openDialog()}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Open preferences"
        >
          <Settings className="size-5" />
        </Button>
      </div>
    </header>
  );
}
