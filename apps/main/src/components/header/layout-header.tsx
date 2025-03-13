'use client';

// import {
//   Breadcrumb,
//   BreadcrumbItem,
//   BreadcrumbList,
// } from '@llml/ui/components/ui/breadcrumb';
import { Button } from '@llml/ui/components/ui/button';
import { SidebarTrigger } from '@llml/ui/components/ui/sidebar';
import { useIsMobile } from '@llml/ui/hooks/use-mobile';
import { PanelRightOpen, Settings } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useArtifacts } from '../artifacts/artifacts-context';
import { usePreferencesDialog } from '../preferences/preferences-dialog-provider';

export function LayoutHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const isHomePage = pathname === '/';
  const { openDialog } = usePreferencesDialog();
  const { isVisible, toggleVisibility } = useArtifacts();

  return (
    <header className="flex shrink-0 items-center justify-between gap-2 overflow-hidden py-2">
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
      <div className="mr-4 flex items-center gap-2 ">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => openDialog()}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Open preferences"
        >
          <Settings className="size-5" />
        </Button>

        {/* Browser collapse toggle */}
        {!isVisible && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleVisibility}
            className="group h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <PanelRightOpen className="h-4 w-4" />
          </Button>
        )}
      </div>
    </header>
  );
}
