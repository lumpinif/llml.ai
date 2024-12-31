'use client';

import { Shell } from '@/components/ui/shell';
import { Button } from '@llml/ui/components/ui/button';
import { Input } from '@llml/ui/components/ui/input';
import { Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';
import { parseAsInteger, useQueryState } from 'nuqs';

export function UrlState() {
  const [hello, setHello] = useQueryState('hello', { defaultValue: '' });
  const [count, setCount] = useQueryState(
    'count',
    parseAsInteger.withDefault(0),
  );

  return (
    <Shell
      header={{
        icon: <LinkIcon className="size-3.5" />,
        title: (
          <span className="flex items-center gap-1">
            Url state manager - by
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href="https://nuqs.47ng.com/?ref=llml-app.vercel.app"
              className=" underline transition-colors duration-200 ease-out hover:cursor-pointer hover:text-primary"
            >
              Nuqs
            </Link>
          </span>
        ),
      }}
    >
      <div className="flex h-fit flex-col space-y-4 p-4 sm:p-8">
        <h3 className="text-muted-foreground text-sm">
          Check the url in your browser
        </h3>
        <div className="mx-auto flex w-full flex-col justify-center space-y-4 ">
          <Input
            value={hello}
            placeholder="Type something"
            onChange={(e) => setHello(e.target.value || null)}
          />
          <Button onClick={() => setCount((c) => c + 1)} className="w-full">
            Count: {count}
          </Button>
        </div>
      </div>
    </Shell>
  );
}
