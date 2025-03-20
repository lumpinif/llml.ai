'use client';

import { Button } from '@llml/ui/components/ui/button';
import { useInsetResize } from '@llml/ui/hooks/use-inset-resize';
import { cn } from '@llml/ui/lib/utils';
import type { JSONValue, UIMessage } from 'ai';
import { GripVertical, Maximize, Minimize, X } from 'lucide-react';
import * as React from 'react';

// Constants for the debugger
const DEBUGGER_WIDTH_COOKIE_NAME = 'chat:debugger:width';
const DEBUGGER_HEIGHT_COOKIE_NAME = 'chat:debugger:height';
const DEBUGGER_POSITION_COOKIE_NAME = 'chat:debugger:position';
const DEBUGGER_MINIMIZED_COOKIE_NAME = 'chat:debugger:minimized';
const DEBUGGER_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 1 week
const MIN_DEBUGGER_WIDTH = '14rem';
const MAX_DEBUGGER_WIDTH = '50rem';
const MIN_DEBUGGER_HEIGHT = '10rem';
const MAX_DEBUGGER_HEIGHT = '80rem';
const DEFAULT_DEBUGGER_WIDTH = '30rem';
const DEFAULT_DEBUGGER_HEIGHT = '20rem';

interface ChatDebuggerProps {
  chatId?: string;
  error?: Error;
  className?: string;
  messages?: Array<UIMessage>;
  data?: JSONValue[];
  status?: string;
  onClose?: () => void;
}

interface DebuggerState {
  width: string;
  height: string;
  position: { x: number; y: number };
  isMinimized: boolean;
  isDragging: boolean;
  dragStartPosition: { x: number; y: number };
}

export function ChatDebugger({
  chatId,
  className,
  messages,
  error,
  data,
  status,
  onClose,
}: ChatDebuggerProps) {
  // Initialize state from cookies or defaults
  const [state, setState] = React.useState<DebuggerState>(() => {
    // Default state
    const defaultState: DebuggerState = {
      width: DEFAULT_DEBUGGER_WIDTH,
      height: DEFAULT_DEBUGGER_HEIGHT,
      position: { x: 20, y: 20 },
      isMinimized: false,
      isDragging: false,
      dragStartPosition: { x: 0, y: 0 },
    };

    // Try to get state from cookies
    try {
      if (typeof document !== 'undefined') {
        const cookiesMap = document.cookie
          .split(';')
          .reduce<Record<string, string>>((acc, cookie) => {
            const parts = cookie.trim().split('=');
            if (parts[0]) acc[parts[0]] = parts[1] || '';
            return acc;
          }, {});

        // Get width from cookie
        if (
          DEBUGGER_WIDTH_COOKIE_NAME in cookiesMap &&
          cookiesMap[DEBUGGER_WIDTH_COOKIE_NAME]
        ) {
          defaultState.width = cookiesMap[DEBUGGER_WIDTH_COOKIE_NAME];
        }

        // Get height from cookie
        if (
          DEBUGGER_HEIGHT_COOKIE_NAME in cookiesMap &&
          cookiesMap[DEBUGGER_HEIGHT_COOKIE_NAME]
        ) {
          defaultState.height = cookiesMap[DEBUGGER_HEIGHT_COOKIE_NAME];
        }

        // Get position from cookie
        if (
          DEBUGGER_POSITION_COOKIE_NAME in cookiesMap &&
          cookiesMap[DEBUGGER_POSITION_COOKIE_NAME]
        ) {
          try {
            defaultState.position = JSON.parse(
              decodeURIComponent(cookiesMap[DEBUGGER_POSITION_COOKIE_NAME]),
            );
          } catch (e) {
            console.error('Failed to parse debugger position from cookie', e);
          }
        }

        // Get minimized state from cookie
        if (
          DEBUGGER_MINIMIZED_COOKIE_NAME in cookiesMap &&
          cookiesMap[DEBUGGER_MINIMIZED_COOKIE_NAME]
        ) {
          defaultState.isMinimized =
            cookiesMap[DEBUGGER_MINIMIZED_COOKIE_NAME] === 'true';
        }
      }
    } catch (e) {
      console.error('Failed to get debugger state from cookies', e);
    }

    return defaultState;
  });

  // Save state to cookies
  const saveStateToCookies = React.useCallback(
    (newState: Partial<DebuggerState>) => {
      const updatedState = { ...state, ...newState };

      document.cookie = `${DEBUGGER_WIDTH_COOKIE_NAME}=${updatedState.width}; path=/; max-age=${DEBUGGER_COOKIE_MAX_AGE}`;
      document.cookie = `${DEBUGGER_HEIGHT_COOKIE_NAME}=${updatedState.height}; path=/; max-age=${DEBUGGER_COOKIE_MAX_AGE}`;
      document.cookie = `${DEBUGGER_POSITION_COOKIE_NAME}=${encodeURIComponent(
        JSON.stringify(updatedState.position),
      )}; path=/; max-age=${DEBUGGER_COOKIE_MAX_AGE}`;
      document.cookie = `${DEBUGGER_MINIMIZED_COOKIE_NAME}=${updatedState.isMinimized}; path=/; max-age=${DEBUGGER_COOKIE_MAX_AGE}`;

      setState(updatedState);
    },
    [state],
  );

  // Toggle debugger visibility
  const toggleDebugger = React.useCallback(() => {
    if (onClose) onClose();
  }, [onClose]);

  // Toggle minimized state
  const toggleMinimized = React.useCallback(() => {
    saveStateToCookies({ isMinimized: !state.isMinimized });
  }, [saveStateToCookies, state.isMinimized]);

  // Handle width resize
  const handleWidthResize = React.useCallback(
    (width: string) => {
      saveStateToCookies({ width });
    },
    [saveStateToCookies],
  );

  // Handle height resize
  const handleHeightResize = React.useCallback(
    (height: string) => {
      saveStateToCookies({ height });
    },
    [saveStateToCookies],
  );

  // Horizontal resize handler using useInsetResize
  const {
    dragRef: horizontalDragRef,
    handleMouseDown: handleHorizontalMouseDown,
  } = useInsetResize({
    direction: 'right',
    currentWidth: state.width,
    onResize: handleWidthResize,
    minResizeWidth: MIN_DEBUGGER_WIDTH,
    maxResizeWidth: MAX_DEBUGGER_WIDTH,
    isNested: true,
  });

  // Handle drag start for moving the debugger
  const handleDragStart = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      setState((prev) => ({
        ...prev,
        isDragging: true,
        dragStartPosition: {
          x: e.clientX - prev.position.x,
          y: e.clientY - prev.position.y,
        },
      }));
    },
    [],
  );

  // Handle dragging
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!state.isDragging) return;

      const newX = e.clientX - state.dragStartPosition.x;
      const newY = e.clientY - state.dragStartPosition.y;

      // Ensure debugger stays within viewport bounds
      const maxX = window.innerWidth - Number.parseInt(state.width);
      const maxY = window.innerHeight - Number.parseInt(state.height);

      const boundedX = Math.max(0, Math.min(newX, maxX));
      const boundedY = Math.max(0, Math.min(newY, maxY));

      setState((prev) => ({
        ...prev,
        position: { x: boundedX, y: boundedY },
      }));
    };

    const handleMouseUp = () => {
      if (state.isDragging) {
        saveStateToCookies({
          isDragging: false,
          position: state.position,
        });
      }
    };

    if (state.isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    state.isDragging,
    state.dragStartPosition,
    state.position,
    state.width,
    state.height,
    saveStateToCookies,
  ]);

  // Custom resize handler for vertical resizing
  const [isResizingHeight, setIsResizingHeight] = React.useState(false);
  const startHeightRef = React.useRef(0);
  const startYRef = React.useRef(0);

  const handleVerticalMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsResizingHeight(true);
      // Parse the height value correctly by extracting the numeric part
      const heightValue = state.height.replace(/[^\d.]/g, '');
      startHeightRef.current = Number.parseFloat(heightValue) * 16; // Convert rem to px
      startYRef.current = e.clientY;
    },
    [state.height],
  );

  React.useEffect(() => {
    const handleVerticalMouseMove = (e: MouseEvent) => {
      if (!isResizingHeight) return;

      const deltaY = e.clientY - startYRef.current;
      const newHeight = startHeightRef.current + deltaY;

      // Convert to rem for consistency with horizontal resize
      // Extract numeric values from min/max height strings
      const minHeight = Number.parseFloat(
        MIN_DEBUGGER_HEIGHT.replace(/[^\d.]/g, ''),
      );
      const maxHeight = Number.parseFloat(
        MAX_DEBUGGER_HEIGHT.replace(/[^\d.]/g, ''),
      );

      const newHeightRem = `${Math.max(
        minHeight,
        Math.min(maxHeight, newHeight / 16),
      )}rem`;

      handleHeightResize(newHeightRem);
    };

    const handleVerticalMouseUp = () => {
      setIsResizingHeight(false);
    };

    if (isResizingHeight) {
      document.addEventListener('mousemove', handleVerticalMouseMove);
      document.addEventListener('mouseup', handleVerticalMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleVerticalMouseMove);
      document.removeEventListener('mouseup', handleVerticalMouseUp);
    };
  }, [isResizingHeight, handleHeightResize]);

  return (
    <div
      className={cn(
        'fixed z-50 flex flex-col overflow-hidden rounded-md border bg-background/30 shadow-md backdrop-blur-md',
        state.isMinimized ? 'h-10' : '',
        className,
      )}
      style={{
        width: state.width,
        height: state.isMinimized ? 'auto' : state.height,
        left: `${state.position.x}px`,
        top: `${state.position.y}px`,
      }}
    >
      {/* Header/Drag Handle */}
      <div
        className="flex h-10 cursor-move items-center justify-between border-b bg-muted px-3"
        onMouseDown={handleDragStart}
        role="button"
        tabIndex={0}
        aria-label="Drag to move debugger"
      >
        <div className="flex select-none items-center gap-2 text-xs">
          <GripVertical className="h-4 w-4" />
          <span className="flex items-center gap-2 text-nowrap">
            Chat Debugger{' '}
            <p
              className={cn(
                'text-green-500 text-xs capitalize transition-all ease-in-out',
                status !== 'ready' && 'animate-pulse text-blue-500',
              )}
            >
              • {status}
            </p>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={toggleMinimized}
          >
            {state.isMinimized ? (
              <Maximize className="h-3 w-3" />
            ) : (
              <Minimize className="h-3 w-3" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={toggleDebugger}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Content */}
      {!state.isMinimized && (
        <>
          <pre className="flex-1 overflow-auto text-pretty p-4 text-xs">
            {JSON.stringify({ error, chatId, data, messages }, null, 2)}
          </pre>

          {/* Horizontal resize handle */}
          <button
            ref={horizontalDragRef}
            onMouseDown={handleHorizontalMouseDown}
            className="absolute top-0 right-0 bottom-0 z-10 w-1 cursor-ew-resize hover:bg-primary/20"
            aria-label="Resize width"
            type="button"
          />

          {/* Vertical resize handle */}
          <div
            onMouseDown={handleVerticalMouseDown}
            className="h-1 w-full cursor-ns-resize hover:bg-primary/20"
            aria-label="Resize height"
            role="button"
            tabIndex={0}
          />

          {/* Corner resize handle */}
          <div
            onMouseDown={(e) => {
              handleHorizontalMouseDown(e);
              handleVerticalMouseDown(e);
            }}
            className="absolute right-0 bottom-0 h-4 w-4 cursor-nwse-resize"
            aria-label="Resize corner"
            role="button"
            tabIndex={0}
          />
        </>
      )}
    </div>
  );
}
