'use client';

import { useChangeLocale, useCurrentLocale } from '@/locales/client';
import { Icons } from '@llml/ui/components/icons/index';
import { Button } from '@llml/ui/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@llml/ui/components/ui/dropdown-menu';
import { cn } from '@llml/ui/lib/utils';
import { Suspense } from 'react';

const locales = ['en', 'fr', 'cn'];

function LocaleSwitchContent() {
  const currentLocale = useCurrentLocale();
  const changeLocale = useChangeLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="size-7 border-none shadow-none outline-none"
        >
          <Icons.Globe className="size-4" />
          <span className="sr-only">Switch language</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {locales.map((locale) => (
          <DropdownMenuItem
            key={locale}
            onClick={() => changeLocale(locale as 'en' | 'cn' | 'fr')}
            className={cn(
              'text-sm hover:cursor-pointer',
              currentLocale === locale
                ? 'font-medium text-primary'
                : 'text-muted-foreground',
            )}
          >
            {locale.toUpperCase()}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LocaleSwitch() {
  return (
    <Suspense
      fallback={
        <Button
          size="icon"
          variant="outline"
          className="size-7 border-none shadow-none outline-none"
        >
          <Icons.Globe className="size-4" />
        </Button>
      }
    >
      <LocaleSwitchContent />
    </Suspense>
  );
}
