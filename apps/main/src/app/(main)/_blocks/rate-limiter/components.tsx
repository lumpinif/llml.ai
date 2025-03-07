'use client';

import { Shell } from '@/components/ui/shell';
import { showErrorToast } from '@/lib/errors';
import { Button } from '@llml/ui/components/ui/button';
import { InfinityIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { checkRateLimit } from './actions';

export function RateLimiter() {
  const [isPending, setIsPending] = useState(false);

  async function onSubmit() {
    try {
      setIsPending(true);

      const { error } = await checkRateLimit();
      if (error) throw new Error(error);

      toast.success('Success');
    } catch (error) {
      showErrorToast(error);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Shell
      header={{
        icon: <InfinityIcon className="size-3.5" />,
        title: 'Rate limiter',
      }}
    >
      <div className="h-fit p-4 sm:p-8 ">
        <div className="mx-auto flex w-full flex-col justify-center space-y-4 ">
          <Button className="w-full" onClick={onSubmit} disabled={isPending}>
            Submit
          </Button>
        </div>
      </div>
    </Shell>
  );
}
