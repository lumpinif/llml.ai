'use client';

import { Cookies } from '@/config';
import { SidebarInset } from '@llml/ui/components/ui/sidebar';
import { useInsetResize } from '@llml/ui/hooks/use-inset-resize';
import { cn } from '@llml/ui/lib/utils';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Transition } from 'motion/react';
import React from 'react';
import { useArtifactStates } from './artifact-state.context';

// Create a motion component from SidebarInset
const MotionSidebarInset = motion.create(SidebarInset);

interface ArtifactProps {
  children?: React.ReactNode;
  sidebarInsetProps?: React.ComponentProps<typeof SidebarInset>;
}

export function Artifact({ children, sidebarInsetProps }: ArtifactProps) {
  const {
    isVisible,
    width,
    setWidth,
    isDraggingRail,
    isFullWindow,
    setIsDraggingRail,
    toggleVisibility,
  } = useArtifactStates();
  const prefersReducedMotion = useReducedMotion();
  const { handleMouseDown, dragRef } = useInsetResize({
    direction: 'left',
    currentWidth: width,
    onResize: setWidth,
    onToggle: toggleVisibility,
    isCollapsed: !isVisible,
    minResizeWidth: Cookies.MIN_ARTIFACT_WIDTH,
    maxResizeWidth: Cookies.MAX_ARTIFACT_WIDTH,
    widthCookieName: Cookies.ARTIFACT_WIDTH_COOKIE_NAME,
    widthCookieMaxAge: Cookies.ARTIFACT_COOKIE_MAX_AGE,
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
        duration: 0.25,
        ease: [0.26, 1, 0.5, 1],
      };

  const withResizingHandler = true;

  return (
    <AnimatePresence initial={false}>
      {isVisible && (
        <>
          {/* Resizing handler */}
          {withResizingHandler && (
            <div
              style={{
                opacity: isVisible ? 1 : 0,
                transition: shouldReduceMotion
                  ? 'none'
                  : 'width 0.25s ease, opacity 0.25s ease',
              }}
              className="group hidden h-full items-center justify-center md:flex"
            >
              <div
                className={cn(
                  isDraggingRail &&
                    'z-50 w-2 cursor-e-resize bg-primary/50 transition-none',
                  'h-12 w-1 translate-x-1 cursor-e-resize rounded-full bg-primary/10 transition-all duration-200 ease-out',
                  'group-hover:h-20 group-hover:w-2 group-hover:cursor-e-resize group-hover:bg-primary/50',
                )}
              />
              <button
                type="button"
                ref={dragRef}
                onMouseDown={handleMouseDown}
                className={cn(
                  'cursor-w-resize',
                  'absolute inset-y-0 z-50 hidden w-8 translate-x-[4.5px] transition-all ease-out after:absolute after:inset-y-0 after:left-1/2 after:w-[1px] sm:flex',
                )}
                title="Resize Artifacts Panel"
              />
            </div>
          )}
          <MotionSidebarInset
            layout={shouldReduceMotion ? false : 'size'}
            key="artifacts"
            initial={{
              width: 0,
              opacity: 0,
              filter: 'blur(10px)',
              scale: 1,
            }}
            animate={{
              width,
              opacity: 1,
              filter: 'blur(0px)',
              scale: 1,
              transition: { duration: 0 },
            }}
            exit={{
              width: 0,
              marginLeft: 0,
              marginRight: 0,
              border: 0,
              opacity: 0,
              scale: 0.75,
              display: 'none',
              filter: 'blur(10px)',
              transition: transitionSettings,
            }}
            transition={transitionSettings}
            style={{ flex: 'initial', marginLeft: 0, position: 'relative' }}
            className={cn(
              'overflow-hidden bg-muted peer-data-[variant=inset]:max-h-[calc(100svh-theme(spacing.4))] max-md:max-h-[calc(100svh-theme(spacing.4))] md:dark:border-none',
              isDraggingRail && 'transition-none',
              sidebarInsetProps?.className,
              isFullWindow &&
                'md:peer-data-[variant=inset]:!ml-2 peer-data-[variant=inset]:max-h-[calc(100svh-theme(spacing.4))] peer-data-[variant=inset]:min-h-[calc(100svh-theme(spacing.4))] max-md:max-h-[calc(100svh-theme(spacing.4))] md:peer-data-[variant=inset]:m-2',
              'md:peer-data-[variant=inset]:!shadow-artifact dark:md:peer-data-[variant=inset]:!shadow-artifact-dark',
            )}
          >
            {children}
          </MotionSidebarInset>
        </>
      )}
    </AnimatePresence>
  );
}
