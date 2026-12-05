'use client';

import { Button } from '@llml/ui/components/ui/button';
import { SidebarTrigger } from '@llml/ui/components/ui/sidebar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import { useIsMobile } from '@llml/ui/hooks/use-mobile';
import { cn } from '@llml/ui/lib/utils';
import { AppWindow } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useArtifactVisibility } from '../artifact/artifact-state.context';
import { usePreferencesDialog } from '../preferences/preferences-dialog-provider';
import { DomainMovedBanner } from './domain-moved-banner';

export function LayoutHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const isHomePage = pathname === '/';
  const { openDialog } = usePreferencesDialog();
  const { isVisible, toggleVisibility } = useArtifactVisibility();

  return (
    <header
      className={cn(
        'flex shrink-0 items-center justify-between gap-2 overflow-hidden py-2',
        // isVisible && 'pb-1',
      )}
    >
      <div className="flex items-center gap-2 px-4">
        {isMobile && <SidebarTrigger className="-ml-1 text-muted-foreground" />}
        {/* {isHomePage && (
          <Link
            href="/pricing"
            className="font-mono text-muted-foreground text-xs hover:text-primary"
          >
            Pricing
          </Link>
        )} */}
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
      <DomainMovedBanner />
      <div className="mr-2 flex h-full min-h-7 items-center">
        {/* <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openDialog()}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Open preferences"
            >
              <Settings className="size-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent align="end">
            <span>Open Preferences</span>
          </TooltipContent>
        </Tooltip> */}
        {/* Browser collapse toggle */}
        {!isVisible && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleVisibility}
                className={cn(
                  'group size-7 text-muted-foreground hover:text-foreground',
                  'transition-all duration-300 ease-out',
                )}
              >
                <AppWindow className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent align="end">
              <span>
                Open Browser{' '}
                <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
                  Ctrl + B
                </kbd>
              </span>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </header>
  );
}
