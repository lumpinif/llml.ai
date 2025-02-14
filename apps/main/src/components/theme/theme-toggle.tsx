'use client';

import { Button } from '@llml/ui/components/ui/button';
import { cn } from '@llml/ui/lib/utils';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Shell } from '../ui/shell';

export function ThemeToggleDemo() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
      <DirectThemeToggle />
      <ThemeGroupToggle />
    </div>
  );
}

export function HeaderThemeToggle() {
  const { setTheme, theme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      className="size-7 border-none shadow-none outline-none"
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
    >
      <Sun
        className="dark:-rotate-90 size-5 rotate-0 scale-100 transition-all dark:scale-0"
        aria-hidden="true"
      />
      <Moon
        className="absolute size-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
        aria-hidden="true"
      />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

export function DirectThemeToggle() {
  const { setTheme, theme } = useTheme();

  return (
    <Shell
      className="w-full"
      header={{
        icon: <Moon className="size-3.5" />,
        title: 'Theme toggle',
      }}
    >
      <div className="flex h-fit items-center justify-center p-4 sm:p-8">
        <Button
          variant="outline"
          size="icon"
          className="rounded-lg"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          <Sun
            className="dark:-rotate-90 size-5 rotate-0 scale-100 transition-all dark:scale-0"
            aria-hidden="true"
          />
          <Moon
            className="absolute size-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
            aria-hidden="true"
          />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </Shell>
  );
}

export function ThemeGroupToggle() {
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const themes = [
    { value: 'light', icon: Sun },
    { value: 'dark', icon: Moon },
    { value: 'system', icon: Monitor },
  ];

  const getTitle = () => {
    if (!mounted) return 'Group toggle';
    return (
      (theme ?? 'system').charAt(0).toUpperCase() + (theme ?? 'system').slice(1)
    );
  };

  return (
    <Shell
      className="w-full"
      header={{
        icon: <Moon className="size-3.5" />,
        title: getTitle(),
      }}
    >
      <div className="h-fit p-3 sm:p-7">
        <div className="mx-auto flex size-fit flex-nowrap items-center justify-center gap-0.5 rounded-full border p-0.5">
          {themes.map(({ value, icon: Icon }) => (
            <Button
              key={value}
              size="icon"
              className={cn(
                'rounded-full border-none outline-none',
                mounted && theme === value ? 'bg-muted' : 'hover:bg-muted/50',
              )}
              variant={mounted && theme === value ? 'outline' : 'ghost'}
              onClick={() => setTheme(value)}
            >
              <Icon className="size-5" />
              <span className="sr-only">Set {value} theme</span>
            </Button>
          ))}
        </div>
      </div>
    </Shell>
  );
}
