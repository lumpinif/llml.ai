'use client';

import { cn } from '@llml/ui/lib/utils';
import { type MotionProps, motion } from 'motion/react';
import React, { memo } from 'react';

interface AuroraTextProps
  extends Omit<React.HTMLAttributes<HTMLElement>, keyof MotionProps> {
  className?: string;
  children: React.ReactNode;
  as?: React.ElementType;
}

function AuroraTextComponent({
  className,
  children,
  as: Component = 'span',
  ...props
}: AuroraTextProps) {
  const MotionComponent = motion.create(Component);

  return (
    <MotionComponent
      className={cn('relative inline-flex overflow-hidden', className)}
      {...props}
    >
      {children}
      <span className="pointer-events-none absolute inset-0 mix-blend-lighten dark:mix-blend-darken">
        {/* biome-ignore lint/style/useSelfClosingElements: <explanation> */}
        <span className="-top-1/2 pointer-events-none absolute h-[30vw] w-[30vw] animate-[aurora-border_6s_ease-in-out_infinite,aurora-1_12s_ease-in-out_infinite_alternate] bg-[hsl(var(--color-1))] mix-blend-overlay blur-[1rem] md:size-[20vw]"></span>
        {/* biome-ignore lint/style/useSelfClosingElements: <explanation> */}
        <span className="pointer-events-none absolute top-0 right-0 h-[30vw] w-[30vw] animate-[aurora-border_6s_ease-in-out_infinite,aurora-2_12s_ease-in-out_infinite_alternate] bg-[hsl(var(--color-2))] mix-blend-overlay blur-[1rem] md:size-[10vw]"></span>
        {/* biome-ignore lint/style/useSelfClosingElements: <explanation> */}
        <span className="pointer-events-none absolute bottom-0 left-0 h-[30vw] w-[30vw] animate-[aurora-border_6s_ease-in-out_infinite,aurora-3_12s_ease-in-out_infinite_alternate] bg-[hsl(var(--color-3))] mix-blend-overlay blur-[1rem] md:size-[10vw]"></span>
        {/* biome-ignore lint/style/useSelfClosingElements: <explanation> */}
        <span className="-bottom-1/2 pointer-events-none absolute right-0 h-[30vw] w-[30vw] animate-[aurora-border_6s_ease-in-out_infinite,aurora-4_12s_ease-in-out_infinite_alternate] bg-[hsl(var(--color-4))] mix-blend-overlay blur-[1rem] md:size-[10vw]"></span>
      </span>
    </MotionComponent>
  );
}

// Memoize the component to prevent unnecessary re-renders
export const AuroraText = memo(AuroraTextComponent);
