'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@llml/ui/components/ui/breadcrumb';
// import { Separator } from '@llml/ui/components/ui/separator';
// import { SidebarTrigger } from '@llml/ui/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import { GithubLink } from '../github/github-link';
import { LocaleSwitch } from '../locale/locale-switch';
import { HeaderThemeToggle } from '../theme/theme-toggle';

export function LayoutHeader() {
  const currentPath = usePathname();
  const isHomePage = currentPath === '/';

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-2 overflow-hidden">
      <div className="flex items-center gap-2 px-4">
        {/* <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" /> */}
        <Breadcrumb>
          <BreadcrumbList>
            {isHomePage ? (
              <BreadcrumbItem>
                <BreadcrumbPage className="font-medium text-muted-foreground">
                  Welcome to llml.ai - Best AI coding agent
                </BreadcrumbPage>
              </BreadcrumbItem>
            ) : (
              <>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/">llml</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="capitalize">
                    {currentPath.split('/')[1]?.replace(/[^a-zA-Z0-9]/g, ' ')}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="mr-2 flex items-center justify-end gap-1">
        {/* <GithubLink /> */}
        <LocaleSwitch />
        <HeaderThemeToggle />
      </div>
    </header>
  );
}
