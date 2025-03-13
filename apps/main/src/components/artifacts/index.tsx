'use client';

import { SidebarInset } from '@llml/ui/components/ui/sidebar';
import { useInsetResize } from '@llml/ui/hooks/use-inset-resize';
import { cn } from '@llml/ui/lib/utils';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Transition } from 'motion/react';
import React from 'react';
import { useArtifacts } from './artifacts-context';
import { VirtualBrowser } from './virtual-browser';

// Create a motion-enhanced version of SidebarInset
const MotionSidebarInset = motion(SidebarInset);

// Constants for min/max width
const MIN_ARTIFACTS_WIDTH = '16rem';
const MAX_ARTIFACTS_WIDTH = '60rem';

export function Artifacts() {
  const {
    isVisible,
    width,
    isDraggingRail,
    setWidth,
    setIsDraggingRail,
    toggleVisibility,
  } = useArtifacts();
  const prefersReducedMotion = useReducedMotion();

  // Use the new useInsetResize hook with left direction for artifacts panel
  const { handleMouseDown } = useInsetResize({
    direction: 'left',
    currentWidth: width,
    onResize: setWidth,
    onToggle: toggleVisibility,
    isCollapsed: !isVisible,
    minResizeWidth: MIN_ARTIFACTS_WIDTH,
    maxResizeWidth: MAX_ARTIFACTS_WIDTH,
    enableAutoCollapse: true,
    setIsDraggingRail,
  });

  // Determine if we should use animations
  const shouldReduceMotion = isDraggingRail || prefersReducedMotion;

  // Create transition settings based on dragging state
  const transitionSettings: Transition = shouldReduceMotion
    ? { duration: 0 } // Use instant transition when dragging
    : {
        duration: 0.15,
        ease: [0.26, 1, 0.5, 1],
      };

  return (
    <AnimatePresence initial={false}>
      {isVisible && (
        <MotionSidebarInset
          layout={shouldReduceMotion ? false : 'size'}
          key="artifacts"
          initial={{ width: 0, opacity: 0, filter: 'blur(12px)', scale: 0.85 }}
          animate={{
            width,
            opacity: 1,
            filter: 'blur(0px)',
            scale: 1,
          }}
          exit={{
            width: 0,
            marginLeft: 0,
            marginRight: 0,
            border: 0,
            opacity: 0,
            scale: 0.85,
            display: 'none',
            filter: 'blur(12px)',
          }}
          transition={transitionSettings}
          style={{ flex: 'initial', marginLeft: 0, position: 'relative' }}
          className={cn(
            'overflow-hidden bg-muted peer-data-[variant=inset]:max-h-[calc(100svh-theme(spacing.4))] max-md:max-h-[calc(100svh-theme(spacing.4))] md:shadow-lg md:dark:border',
            isDraggingRail && 'transition-none',
          )}
        >
          <button
            type="button"
            onMouseDown={handleMouseDown}
            className="-left-2 absolute inset-y-0 z-20 hidden w-4 cursor-w-resize transition-all ease-out after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-sidebar-border sm:flex"
            aria-label="Resize Artifacts Panel"
            title="Resize Artifacts Panel"
          />
          <VirtualBrowser />
        </MotionSidebarInset>
      )}
    </AnimatePresence>
  );
}
