'use client';

import { SidebarInset } from '@llml/ui/components/ui/sidebar';
import { AnimatePresence, motion } from 'motion/react';
import { useArtifacts } from './artifacts-context';
import { VirtualBrowser } from './virtual-browser';

// Create a motion-enhanced version of SidebarInset
const MotionSidebarInset = motion(SidebarInset);

export function Artifacts() {
  const { isVisible } = useArtifacts();

  return (
    <AnimatePresence initial={false}>
      {isVisible && (
        <MotionSidebarInset
          layout="size"
          key="artifacts"
          initial={{ width: 0, opacity: 0, filter: 'blur(12px)' }}
          animate={{ width: '24rem', opacity: 1, filter: 'blur(0px)' }}
          exit={{
            width: 0,
            marginLeft: 0,
            marginRight: 0,
            border: 0,
            opacity: 0,
            display: 'none',
            filter: 'blur(12px)',
          }}
          transition={{
            duration: 0.15,
            ease: [0.26, 1, 0.5, 1],
          }}
          style={{ flex: 'initial', marginLeft: 0 }}
          className="overflow-hidden bg-muted peer-data-[variant=inset]:max-h-[calc(100svh-theme(spacing.4))] max-md:max-h-[calc(100svh-theme(spacing.4))] md:shadow-lg md:dark:border"
        >
          <VirtualBrowser />
        </MotionSidebarInset>
      )}
    </AnimatePresence>
  );
}
