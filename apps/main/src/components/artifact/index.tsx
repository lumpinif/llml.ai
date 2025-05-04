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

  const withResizingHandler = !isFullWindow;

  return (
    <AnimatePresence initial={false}>
      {isVisible && (
        <>
          {/* Resizing handler */}
          {withResizingHandler && (
            <div
              style={
                {
                  // opacity: isVisible ? 1 : 0,
                  // transition: shouldReduceMotion
                  //   ? 'none'
                  //   : 'width 0.25s ease, opacity 0.25s ease',
                }
              }
              className={cn(
                'relative hidden h-full items-center justify-center',
                '-translate-x-1/2 pr-1',
                isVisible ? 'md:inline-flex' : 'hidden',
              )}
            >
              {/* handler */}
              <button
                type="button"
                ref={dragRef}
                onMouseDown={handleMouseDown}
                className={cn(
                  'peer rounded-r-xl',
                  'cursor-w-resize',
                  'hover:-right-[6px] -right-[4px] !z-50 absolute inset-y-2 hidden w-6 sm:flex',
                )}
                title="Resize Artifacts Panel"
              />
              <div
                className={cn(
                  'h-12 w-1 cursor-e-resize rounded-full bg-primary/10 transition-all duration-200 ease-out',
                  isDraggingRail &&
                    '!h-20 !w-2 z-50 cursor-e-resize bg-primary/50 transition-none',
                  'peer-hover:h-20 peer-hover:w-2 peer-hover:cursor-e-resize peer-hover:bg-primary/50',
                )}
              />
            </div>
          )}
          <MotionSidebarInset
            layout={
              shouldReduceMotion
                ? false
                : isFullWindow
                  ? 'preserve-aspect'
                  : 'size'
            }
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
              transition: {
                ...transitionSettings,
                ...(shouldReduceMotion ? { duration: 0 } : { duration: 0.15 }),
              },
            }}
            exit={{
              width: 0,
              marginLeft: 0,
              marginRight: 0,
              border: 0,
              opacity: 0,
              scale: 1,
              display: 'none',
              filter: 'blur(10px)',
              transition: transitionSettings,
            }}
            transition={transitionSettings}
            style={{ flex: 'initial', marginLeft: 0, position: 'relative' }}
            className={cn(
              'md:pr-1',
              '!shadow-none bg-sidebar',
              'flex items-center justify-center',
            )}
          >
            <div
              className={cn(
                'size-full overflow-hidden rounded-xl md:max-h-[calc(100svh-theme(spacing.28))] md:min-h-[calc(100svh-theme(spacing.28))]',
                'md:!shadow-artifact dark:md:!shadow-artifact-dark',
                isFullWindow &&
                  'md:!shadow-none dark:md:!shadow-none border md:h-[calc(100svh-theme(spacing.4))] md:max-h-[calc(100svh-theme(spacing.4))] md:min-h-[calc(100svh-theme(spacing.4))]',
              )}
            >
              <div className={cn('relative size-full')}>{children}</div>
            </div>
          </MotionSidebarInset>
        </>
      )}
    </AnimatePresence>
  );
}
