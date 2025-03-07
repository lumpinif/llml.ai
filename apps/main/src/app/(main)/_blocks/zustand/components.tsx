'use client';

import { Shell } from '@/components/ui/shell';
import { Button } from '@llml/ui/components/ui/button';
import NumberFlow from '@number-flow/react';
import { Minus, Plus, Route } from 'lucide-react';
import React from 'react';
import { useStore } from './store';

export function Zustand() {
  return (
    <Shell
      header={{
        icon: <Route className="size-3.5" />,
        title: 'Zustand',
      }}
    >
      <div className="h-fit p-4 sm:p-8 ">
        <div
          className="mx-auto flex w-full flex-col justify-center space-y-3"
          // style={{ scale: 0.9 }}
        >
          <IncrementButton />
        </div>
      </div>
    </Shell>
  );
}

export function IncrementButton() {
  const count = useStore((state) => state.count);
  const increment = useStore((state) => state.inc);
  const decrement = useStore((state) => state.dec);

  return (
    <div className="flex w-full items-center justify-between">
      <Button onClick={decrement} size="icon">
        <Minus className="size-4" />
      </Button>
      <div className="flex items-center justify-center rounded-lg p-1 text-2xl">
        <NumberFlow
          willChange
          aria-hidden
          trend={(oldValue, value) =>
            Math.sign(Math.abs(value) - Math.abs(oldValue))
          }
          value={count}
          className="pointer-events-none"
        />
      </div>
      <Button onClick={increment} size="icon">
        <Plus className="size-4" />
      </Button>
    </div>
  );
}
