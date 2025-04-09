'use client';

import { SidebarInset } from '@llml/ui/components/ui/sidebar';
import { useInsetResize } from '@llml/ui/hooks/use-inset-resize';
import { cn } from '@llml/ui/lib/utils';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Transition } from 'motion/react';
import React from 'react';
import {
  ARTIFACT_COOKIE_MAX_AGE,
  ARTIFACT_WIDTH_COOKIE_NAME,
  useArtifactStates,
} from './artifact-state.context';

// Create a motion component from SidebarInset
const MotionSidebarInset = motion.create(SidebarInset);

// Constants for min/max width
const MIN_ARTIFACT_WIDTH = '40rem';
const MAX_ARTIFACT_WIDTH = '200rem';

interface ArtifactProps {
  children?: React.ReactNode;
}

export function Artifact({ children }: ArtifactProps) {
  const { isVisible, width, setWidth, isDraggingRail, setIsDraggingRail } =
    useArtifactStates();
  const prefersReducedMotion = useReducedMotion();
  const { handleMouseDown, dragRef } = useInsetResize({
    direction: 'left',
    currentWidth: width,
    onResize: setWidth,
    isCollapsed: !isVisible,
    minResizeWidth: MIN_ARTIFACT_WIDTH,
    maxResizeWidth: MAX_ARTIFACT_WIDTH,
    widthCookieName: ARTIFACT_WIDTH_COOKIE_NAME,
    widthCookieMaxAge: ARTIFACT_COOKIE_MAX_AGE,
    enableAutoCollapse: true,
    setIsDraggingRail,
    isNested: true,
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
        <>
          {/* Resizing handler */}
          <motion.div
            initial={{
              width: 0,
              opacity: 0,
              scale: 0.85,
            }}
            animate={{
              width: 4,
              opacity: 1,
              scale: 1,
            }}
            exit={{
              width: 0,
              opacity: 0,
              scale: 0.85,
            }}
            transition={transitionSettings}
            className="group hidden h-full items-center justify-center md:flex"
          >
            <button
              type="button"
              ref={dragRef}
              onMouseDown={handleMouseDown}
              className="-translate-x-1 h-14 w-2 cursor-e-resize rounded-full bg-primary/10 transition-all duration-200 ease-out hover:cursor-e-resize group-hover:bg-primary/50"
              title="Resize Artifacts Panel"
            />
          </motion.div>
          <MotionSidebarInset
            layout={shouldReduceMotion ? false : 'size'}
            key="artifacts"
            initial={{
              width: 0,
              opacity: 0,
              filter: 'blur(12px)',
              scale: 0.85,
            }}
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
            {children}
          </MotionSidebarInset>
        </>
      )}
    </AnimatePresence>
  );
}
