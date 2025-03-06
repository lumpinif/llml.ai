'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
} from '@llml/ui/components/ui/breadcrumb';
import { SidebarTrigger } from '@llml/ui/components/ui/sidebar';
import { useIsMobile } from '@llml/ui/hooks/use-mobile';
import { ChevronLeft } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

export function LayoutHeader() {
  const currentPath = usePathname();
  const isHomePage = currentPath === '/';
  const isMobile = useIsMobile();
  const router = useRouter();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-2 overflow-hidden">
      <div className="flex items-center gap-2 px-4">
        {isMobile && <SidebarTrigger className="-ml-1 text-muted-foreground" />}
        <Breadcrumb>
          <BreadcrumbList>
            {!isHomePage && (
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbItem
                  onClick={() => {
                    router.back();
                  }}
                  className="hover:cursor-pointer hover:text-primary"
                >
                  <ChevronLeft className="size-4" />
                </BreadcrumbItem>
              </BreadcrumbItem>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  );
}
